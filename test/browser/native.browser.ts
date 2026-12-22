import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import { easeOf, loadedGsap, loadGsap, useEngine } from '../../src/engine.ts'
import { gsapEngine } from '../../src/gsap.ts'
import { MomoMotion, Motion, motionEnter, motionLeave, motionPresetNames, stopMotion } from '../../src/index.ts'
import { cssEase, frameOf, isNative } from '../../src/native.ts'
import { durationOf } from '../../src/tokens.ts'

useEngine(gsapEngine())

const box = (style = 'width: 200px; height: 80px') => {
  const element = document.createElement('div')
  element.style.cssText = style
  document.body.append(element)
  return element
}
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))
const requested = () => performance.getEntriesByType('resource').filter(({ name }) => !name.includes('/src/') && /gsap|lenis/.test(name)).map(({ name }) => name)

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('presets the browser plays itself', () => {
  it('opens, closes half way, opens again and closes without a request for GSAP', async () => {
    const open = ref(false)
    const app = createApp(defineComponent({ render: () => h(Motion, { preset: 'scale', duration: 0.2 }, () => (open.value ? h('div', { id: 'dialog', style: 'width: 200px' }, 'Hi') : undefined)) })).use(MomoMotion)
    app.mount(box())
    const dialog = () => document.getElementById('dialog')
    open.value = true
    await nextTick()
    await wait(60)
    const midway = Number(getComputedStyle(dialog()!).opacity)
    expect(midway).toBeGreaterThan(0)
    expect(midway).toBeLessThan(1)
    open.value = false
    await nextTick()
    expect(Number(getComputedStyle(dialog()!).opacity)).toBeCloseTo(midway, 1)
    open.value = true
    await nextTick()
    await wait(400)
    expect(document.querySelectorAll('#dialog')).toHaveLength(1)
    expect(getComputedStyle(dialog()!).opacity).toBe('1')
    expect(dialog()!.getAnimations()).toHaveLength(0)
    open.value = false
    await nextTick()
    expect(dialog()).not.toBeNull()
    await vi.waitFor(() => expect(dialog()).toBeNull())
    app.unmount()
    expect(requested()).toEqual([])
    expect(loadedGsap()).toBeUndefined()
  })

  it('goes on from where a running animation is, and holds the end of a leave until the next enter', async () => {
    const element = box('width: 200px; height: 80px; opacity: 0.8; transform: rotate(5deg)')
    void motionEnter(element, { from: { opacity: 0, x: 100 } }, { duration: 1 })
    await wait(100)
    const [x] = getComputedStyle(element).translate.split(' ')
    const leaving = motionLeave(element, 'fade', { duration: 0.1 })
    expect(Number.parseFloat(getComputedStyle(element).translate)).toBeCloseTo(Number.parseFloat(x!), 0)
    await leaving
    expect(getComputedStyle(element).opacity).toBe('0')
    void motionEnter(element, 'clip-up', { duration: 1 })
    await wait(700)
    const cut = getComputedStyle(element).clipPath
    void motionLeave(element, 'fade', { duration: 1 })
    expect(cut).toMatch(/^inset\(/)
    expect((element.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.clipPath).toMatch(/^inset\(/)
    await motionEnter(element, 'fade', { duration: 0.05 })
    expect(getComputedStyle(element).opacity).toBe('0.8')
    expect(element.style.transform).toBe('rotate(5deg)')
  })

  it('settles the promise when it is stopped and ends by a timer when no frame comes', async () => {
    const element = box()
    const stopped = motionEnter(element, 'fade', { duration: 60 })
    stopMotion(element)
    await expect(stopped).resolves.toBeUndefined()
    const slow = motionEnter(element, 'fade', { duration: 0.05 })
    element.getAnimations()[0]!.pause()
    await expect(slow).resolves.toBeUndefined()
  })

  it('animates to and from the size of the content', async () => {
    const element = box('padding: 0')
    element.innerHTML = '<p style="height: 60px; margin: 0"></p>'
    const growing = motionEnter(element, 'expand', { duration: 0.2 })
    await wait(50)
    expect(element.offsetHeight).toBeGreaterThan(0)
    expect(element.offsetHeight).toBeLessThan(60)
    await growing
    expect(element.offsetHeight).toBe(60)
    const closing = motionLeave(element, { from: {}, leave: { height: 0, paddingBlock: 0, overflow: 'hidden' } }, { duration: 0.2 })
    await wait(80)
    expect(element.offsetHeight).toBeLessThan(60)
    expect(element.offsetHeight).toBeGreaterThan(0)
    await closing
    expect(element.offsetHeight).toBe(0)
  })

  it('plays a preset with GSAP once it is there, and a plain fade before that', async () => {
    const element = box()
    const first = motionEnter(element, 'flip-x', { duration: 0.1 })
    expect(element.getAnimations()).toHaveLength(1)
    await first
    const gsap = await loadGsap()
    void motionEnter(element, 'flip-x', { duration: 0.1 })
    expect(gsap.getTweensOf(element)).toHaveLength(1)
    await motionLeave(element, 'flip-x', { duration: 0.05 })
    expect(element.style.opacity).toBe('0')
    await motionEnter(element, 'fade', { duration: 0.05 })
    expect(element.style.opacity).toBe('')
    expect(getComputedStyle(element).opacity).toBe('1')
  })

  it('keeps the transform of the element and a tween of the app under a GSAP preset', async () => {
    const gsap = await loadGsap()
    const element = box('width: 200px; height: 80px; transform: rotate(5deg); opacity: 0.8')
    const own = gsap.to(element, { '--own': 1, 'duration': 5 })
    const entering = motionEnter(element, 'flip-x', { duration: 0.3 })
    await wait(60)
    const again = motionEnter(element, 'flip-x', { duration: 0.1 })
    await Promise.all([entering, again])
    expect(element.style.transform).toBe('rotate(5deg)')
    expect(element.style.opacity).toBe('0.8')
    expect(own.isActive()).toBe(true)
    own.kill()
  })

  it('hides and shows with autoAlpha of a GSAP preset, and turns a reduced leave and enter into a fade', async () => {
    const gsap = await loadGsap()
    const element = box()
    await motionEnter(element, { from: { autoAlpha: 0 }, ease: 'bounce.out' }, { duration: 0.05 })
    expect(element.style.opacity).toBe('')
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    void motionEnter(element, 'flip-x')
    expect((element.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]).toMatchObject({ opacity: '0' })
    void motionLeave(element, 'flip-x')
    expect((element.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[1]).toMatchObject({ opacity: '0' })
    expect(gsap.getTweensOf(element)).toHaveLength(0)
    stopMotion(element)
  })

  it('keeps the speed and the presets of two apps on one page', async () => {
    const shop = (speed: number) => {
      const host = box()
      const app = createApp(defineComponent({ render: () => h(Motion, { preset: 'own', appear: true }, () => h('p', 'Hi')) })).use(MomoMotion, { speed, presets: { own: { from: { opacity: 0 }, pace: 'slow' } } })
      app.mount(host)
      const length = host.querySelector('p')!.getAnimations()[0]!.effect!.getTiming().duration
      app.unmount()
      return length
    }
    expect([shop(1), shop(2), shop(1)]).toEqual([450, 225, 450])
  })
})

describe('frames and eases', () => {
  it('reads the tokens of the nearest theme', async () => {
    await loadGsap()
    document.body.innerHTML = '<div style="--m-motion-fast: 90ms; --m-motion-exit: cubic-bezier(0.1, 0, 0, 1)"><p></p></div>'
    const inner = document.querySelector('p')!
    expect(durationOf('fast', inner)).toBe(0.09)
    expect(easeOf('exit', inner)).toBe('momo-0.1,0,0,1')
    expect(durationOf('fast')).toBe(0.15)
    const read = vi.spyOn(window, 'getComputedStyle')
    void motionEnter([inner, ...Array.from({ length: 20 }, () => box())], 'fade')
    expect(read.mock.calls.filter(([element]) => element === inner).length).toBeLessThan(6)
    expect(read.mock.calls.filter(([element]) => element !== inner)).toHaveLength(0)
  })

  it('writes the vars of GSAP as separate properties of CSS', () => {
    const element = box()
    expect(frameOf({ x: 10, yPercent: -50 }, element)).toEqual({ translate: '10px -50%' })
    expect(frameOf({ y: '1rem', scale: 0.9, rotation: 5 }, element)).toEqual({ translate: '0px 1rem', scale: '0.9 0.9', rotate: '5deg' })
    expect(frameOf({ x: 4, xPercent: 50, scaleY: 0, rotate: '1turn', autoAlpha: 0 }, element)).toEqual({ translate: 'calc(4px + 50%) 0px', scale: '1 0', rotate: '1turn', opacity: '0' })
    expect(frameOf({ scaleX: 2, height: 'auto', width: 10, filter: 'blur(1px)', overflow: 'hidden' }, element)).toEqual({ scale: '2 1', height: '80px', width: '10px', filter: 'blur(1px)', overflow: 'hidden' })
  })

  it('tells which vars and eases need GSAP', () => {
    expect(isNative({ opacity: 0, clipPath: 'inset(0)' })).toBe(true)
    expect(isNative({ rotationX: 1 })).toBe(false)
    expect(isNative({ x: () => 1 })).toBe(false)
    const element = box('--m-motion-enter: cubic-bezier(0.1, 0, 0, 1); --m-motion-exit: spring')
    expect(cssEase('enter', element)).toBe('cubic-bezier(0.1, 0, 0, 1)')
    expect(cssEase('exit', element)).toBe('cubic-bezier(0.32, 0, 0.67, 0)')
    expect(cssEase('none')).toBe('linear')
    expect(cssEase('ease-in-out')).toBe('ease-in-out')
    expect(cssEase('power2')).toBe('cubic-bezier(0.33, 1, 0.68, 1)')
    expect(cssEase('expo.inOut')).toBe('cubic-bezier(0.87, 0, 0.13, 1)')
    expect([cssEase('elastic.out(1, 0.5)'), cssEase('power2.outIn')]).toEqual([undefined, undefined])
    expect(motionPresetNames().length).toBeGreaterThan(40)
  })
})
