import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'
import { MomoMotion, Motion, motionSettings, useMotion, useMotionSettings } from '../src/index.ts'
import { loadGsap, loadScroll, loadSplit, useGsap } from '../src/gsap.ts'
import { smoothScroll, startSmoothScroll, stopSmoothScroll, useSmoothScroll } from '../src/smooth.ts'

const app = () => createApp({ render: () => null })

afterEach(() => {
  stopSmoothScroll()
  motionSettings.speed = 1
  motionSettings.reducedMotion = 'fade'
})

describe('MomoMotion plugin', () => {
  it('registers components and directives and leaves smooth scroll off by default', () => {
    const host = app().use(MomoMotion)
    expect(host.component('Motion')).toBeDefined()
    expect(host.component('MotionGroup')).toBeDefined()
    expect(host.directive('reveal')).toBeDefined()
    expect(useSmoothScroll().lenis.value).toBeNull()
  })

  it('gives each app its own speed, reduced motion and presets', async () => {
    const read = (options: object) => {
      let seen: unknown
      const shop = createApp(defineComponent({ setup: () => {
        seen = { ...useMotionSettings(), names: useMotion().presets.includes('mine') }
        return () => h(Motion, { preset: 'mine' })
      } })).use(MomoMotion, options)
      shop.mount(document.createElement('div'))
      shop.unmount()
      return seen
    }
    const mine = { mine: { from: { opacity: 0 } } }
    expect(read({ speed: 2, reducedMotion: 'none', presets: mine })).toEqual({ speed: 2, reducedMotion: 'none', presets: mine, names: true })
    expect(read({ speed: 1 })).toEqual({ speed: 1, reducedMotion: 'fade', presets: {}, names: false })
    expect(read({ speed: 2 })).toMatchObject({ speed: 2 })
    expect(motionSettings).toEqual({ speed: 1, reducedMotion: 'fade' })
  })

  it('runs smooth scroll while an app that asked for it is mounted', async () => {
    const [one, two] = [app().use(MomoMotion, { smooth: smoothScroll({ lerp: 0.1 }) }), app().use(MomoMotion, { smooth: smoothScroll() })]
    one.mount(document.createElement('div'))
    two.mount(document.createElement('div'))
    expect((await startSmoothScroll())?.options.lerp).toBe(0.1)
    one.unmount()
    expect(useSmoothScroll().lenis.value).not.toBeNull()
    two.unmount()
    expect(useSmoothScroll().lenis.value).toBeNull()
    expect(() => app().use(MomoMotion, { smooth: true as never })).toThrow('@momo-framework/motion/smooth')
  })

  it('can skip the globals', () => {
    const quiet = app().use(MomoMotion, { components: false, directives: false })
    expect(quiet.component('MotionGroup')).toBeUndefined()
    expect(quiet.directive('parallax')).toBeUndefined()
  })
})

describe('composables', () => {
  it('reverts what useGsap made inside the component and runs work outside it before mount', async () => {
    let early: number | undefined
    let inside: number | undefined
    const scope = ref<HTMLElement>()
    const wrapper = mount(defineComponent({
      setup: () => {
        const { run } = useGsap(engine => void engine.set('.dot', { x: 10 }), scope)
        early = run(() => 1)
        return () => h('div', { ref: scope }, [h('i', { class: 'dot' })])
      },
    }), { attachTo: document.body })
    expect(early).toBe(1)
    await flushPromises()
    const dot = wrapper.find('.dot').element as HTMLElement
    expect(dot.style.transform).toContain('translate(10px')
    wrapper.unmount()
    expect(dot.style.transform).toBe('')

    const plain = mount(defineComponent({
      setup: () => {
        const { run } = useGsap()
        return () => h('button', { onClick: () => (inside = run(() => 2)) })
      },
    }))
    plain.find('button').element.click()
    expect(inside).toBe(2)
    await flushPromises()
    plain.find('button').element.click()
    expect(inside).toBe(2)
    plain.unmount()
  })

  it('gives the presets, and GSAP with its plugins on demand', async () => {
    const motion = useMotion()
    expect(motion.presets).toContain('fade')
    expect(typeof (await loadGsap()).to).toBe('function')
    const { gsap, ScrollTrigger } = await loadScroll()
    const SplitText = await loadSplit()
    expect(typeof ScrollTrigger.create).toBe('function')
    expect(typeof SplitText.create).toBe('function')
    expect(await loadScroll()).toStrictEqual({ gsap, ScrollTrigger })
    expect(motion.reduced()).toBe(false)
    const element = document.body.appendChild(document.createElement('p'))
    await motion.leave(element, 'fade')
    expect(element.style.opacity).toBe('0')
    await motion.enter(element, 'fade')
    expect(element.style.opacity).toBe('')
  })
})
