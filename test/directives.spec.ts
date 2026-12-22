import { mount } from '@vue/test-utils'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { loadScroll, loadSplit } from '../src/gsap.ts'
import { vMagnetic, vParallax, vReveal } from '../src/index.ts'

const settle = () => new Promise(resolve => setTimeout(resolve, 120))
const loaded = async () => {
  await Promise.all([loadScroll(), loadSplit()])
  await new Promise(resolve => setTimeout(resolve, 0))
}

const host = (template: string, setup: () => Record<string, unknown> = () => ({})) => mount(defineComponent({
  directives: { reveal: vReveal, parallax: vParallax, magnetic: vMagnetic },
  setup,
  template,
}), { attachTo: document.body })

const created = vi.spyOn(ScrollTrigger, 'create')
const lastTrigger = () => created.mock.results.at(-1)!.value as ScrollTrigger
const lastVars = () => created.mock.calls.at(-1)![0]!

afterEach(() => {
  vi.unstubAllGlobals()
  ScrollTrigger.getAll().forEach(trigger => trigger.kill())
})

describe('v-reveal', () => {
  it('hides the element until it scrolls in and then plays the preset once', async () => {
    const wrapper = host('<p v-reveal="\'fade-up\'">Hi</p>')
    const element = wrapper.element as HTMLElement
    expect(element.style.opacity).toBe('0')
    await loaded()
    expect(lastVars().once).toBe(true)
    lastVars().onEnter!(lastTrigger())
    await settle()
    expect(element.style.opacity).toBe('')
    wrapper.unmount()
    expect(ScrollTrigger.getAll()).toHaveLength(0)
  })

  it('splits text into words, staggers children and plays back when asked', async () => {
    const words = host('<h1 v-reveal="{ split: \'words\', start: \'top 50%\' }">Two words</h1>')
    await loaded()
    expect(words.findAll('div').length).toBeGreaterThan(1)
    expect(lastVars().start).toBe('top 50%')
    words.unmount()
    expect(words.element.textContent).toBe('Two words')

    const list = host('<ul v-reveal="{ children: true, once: false, preset: \'fade\' }"><li>a</li><li>b</li></ul>')
    const items = list.findAll('li').map(li => li.element as HTMLElement)
    await loaded()
    lastVars().onEnter!(lastTrigger())
    expect(gsap.getTweensOf(items[1]!)[0]!.vars.stagger).toBe(0.06)
    await settle()
    lastVars().onLeaveBack!(lastTrigger())
    await settle()
    expect(items[0]!.style.opacity).toBe('0')
    list.unmount()

    gsap.globalTimeline.pause()
    const picked = host('<div v-reveal="{ children: \'.x\', stagger: 0.2, delay: 0.1, duration: 0.1 }"><b class="x">1</b><i>2</i></div>')
    await loaded()
    expect((picked.find('i').element as HTMLElement).style.opacity).toBe('')
    expect((picked.find('b').element as HTMLElement).style.opacity).toBe('0')
    picked.unmount()

    const object = host('<p v-reveal="preset">x</p>', () => ({ preset: { from: { opacity: 0.5 } } }))
    expect((object.element as HTMLElement).style.opacity).toBe('0.5')
    object.unmount()

    const plain = host('<p v-reveal>x</p>')
    expect(gsap.getProperty(plain.element, 'y')).toBe(24)
    plain.unmount()
    gsap.globalTimeline.resume()
  })

  it('starts nothing for an element that left before the scroll plugins arrived', async () => {
    const before = created.mock.calls.length
    const wrapper = host('<p v-reveal v-parallax>x</p>')
    wrapper.unmount()
    await loaded()
    expect(created.mock.calls.length).toBe(before)
    expect(gsap.getTweensOf(wrapper.element)).toHaveLength(0)
  })

  it('stays still with reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const wrapper = host('<p v-reveal v-parallax v-magnetic>x</p>')
    expect((wrapper.element as HTMLElement).getAttribute('style')).toBeNull()
    wrapper.unmount()
  })
})

describe('v-parallax and v-magnetic', () => {
  it('moves with the scroll on the axis it is given', async () => {
    const range = (element: Element, axis: string) => {
      const tween = gsap.getTweensOf(element)[0]!
      return [tween.vars.startAt?.[axis], tween.vars[axis], Boolean(tween.scrollTrigger)]
    }
    const y = host('<p v-parallax="0.5">x</p>')
    await loaded()
    expect(range(y.element, 'y')).toEqual([-50, 50, true])
    y.unmount()
    expect(gsap.getTweensOf(y.element)).toHaveLength(0)
    const x = host('<p v-parallax="{ axis: \'x\' }">x</p>')
    await loaded()
    expect(range(x.element, 'x')).toEqual([-20, 20, true])
    x.unmount()
    const plain = host('<p v-parallax>x</p>')
    await loaded()
    expect(range(plain.element, 'y')).toEqual([-20, 20, true])
    plain.unmount()
  })

  it('follows a mouse, ignores touch and springs back', async () => {
    const wrapper = host('<button v-magnetic="0.5">Go</button>')
    const element = wrapper.element as HTMLElement
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 100, height: 40 } as DOMRect)
    await settle()
    element.dispatchEvent(new PointerEvent('pointermove', { clientX: 100, clientY: 40, pointerType: 'touch' }))
    await settle()
    expect(gsap.getProperty(element, 'x')).toBe(0)
    element.dispatchEvent(new PointerEvent('pointermove', { clientX: 100, clientY: 40, pointerType: 'mouse' }))
    await settle()
    expect(gsap.getProperty(element, 'x')).toBeCloseTo(25, 0)
    element.dispatchEvent(new PointerEvent('pointerleave'))
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(gsap.getProperty(element, 'x')).toBeCloseTo(0, 0)
    wrapper.unmount()
    const plain = host('<button v-magnetic>Go</button>')
    plain.unmount()
  })
})
