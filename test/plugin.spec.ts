import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'
import { MomoMotion, motionPreset, motionSettings, startSmoothScroll, stopSmoothScroll, useGsap, useMotion, useSmoothScroll } from '../src/index.ts'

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

  it('takes speed, reduced motion, own presets and smooth scroll', async () => {
    app().use(MomoMotion, { speed: 2, reducedMotion: 'none', presets: { mine: { from: { opacity: 0 } } }, smooth: true })
    expect(motionSettings.speed).toBe(2)
    expect(motionSettings.reducedMotion).toBe('none')
    expect(motionPreset('mine')).toBeDefined()
    expect(await startSmoothScroll()).not.toBeNull()
    stopSmoothScroll()
    app().use(MomoMotion, { smooth: { lerp: 0.1 } })
    expect((await startSmoothScroll())?.options.lerp).toBe(0.1)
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

  it('gives the engine, its plugins on demand and the presets in one place', async () => {
    const motion = useMotion()
    expect(motion.presets).toContain('fade')
    expect(typeof (await motion.gsap()).to).toBe('function')
    const { gsap, ScrollTrigger, SplitText } = await motion.scroll()
    expect(typeof ScrollTrigger.create).toBe('function')
    expect(typeof SplitText.create).toBe('function')
    expect(await motion.scroll()).toStrictEqual({ gsap, ScrollTrigger, SplitText })
    expect(motion.reduced()).toBe(false)
  })
})
