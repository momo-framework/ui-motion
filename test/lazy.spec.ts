import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, withDirectives } from 'vue'

type Motion = typeof import('../src/index.ts')
type Engine = typeof import('../src/engine.ts')

let motion: Motion
let engine: Engine
let gsap: typeof import('../src/gsap.ts')

beforeEach(async () => {
  vi.resetModules()
  engine = await import('../src/engine.ts')
  motion = await import('../src/index.ts')
  gsap = await import('../src/gsap.ts')
  engine.useEngine(gsap.gsapEngine())
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('GSAP on demand', () => {
  it('shows the element at once while GSAP loads, then plays the next animation', async () => {
    const element = document.createElement('div')
    document.body.append(element)
    expect(engine.loadedGsap()).toBeUndefined()
    await motion.motionEnter(element, 'fade-up', { duration: 10 })
    await motion.motionLeave(element, 'fade-up', { duration: 10 })
    expect(element.style.opacity).toBe('')
    await engine.loadGsap()
    expect(engine.loadedGsap()?.getTweensOf(element)).toHaveLength(0)
    void motion.motionEnter(element, 'fade', { duration: 10 })
    expect(engine.loadedGsap()?.getTweensOf(element)).toHaveLength(1)
  })

  it('keeps the named ease of a token until CustomEase is there', () => {
    document.documentElement.style.setProperty('--m-motion-enter', 'cubic-bezier(0.3, 0, 0, 1)')
    expect(engine.easeOf('enter')).toBe('expo.out')
  })

  it('loads GSAP ahead only when the app asks, once the browser is idle', async () => {
    const idle = vi.fn((work: () => void) => work())
    vi.stubGlobal('requestIdleCallback', idle)
    createApp({}).use(motion.MomoMotion)
    expect(idle).not.toHaveBeenCalled()
    createApp({}).use(motion.MomoMotion, { preload: true })
    expect(idle).toHaveBeenCalledOnce()
    expect(await engine.loadGsap()).toBe(engine.loadedGsap())
    vi.stubGlobal('requestIdleCallback', undefined)
    vi.useFakeTimers()
    const later = vi.spyOn(globalThis, 'setTimeout')
    engine.preloadGsap()
    expect(later).toHaveBeenCalledOnce()
    vi.runAllTimers()
  })

  it('asks for GSAP again after a failure, once for callers that ask together', async () => {
    vi.doMock('gsap', () => {
      throw new Error('offline')
    })
    const failed = engine.loadGsap()
    expect(engine.loadGsap()).toBe(failed)
    engine.preloadGsap()
    await motion.motionEnter(document.body, 'flip-x')
    await expect(failed).rejects.toThrow()
    await expect(engine.loadScroll()).rejects.toThrow()
    vi.doUnmock('gsap')
    expect(await engine.loadScroll()).toHaveProperty('ScrollTrigger')
  })

  it('shows a reveal again when GSAP does not load', async () => {
    vi.doMock('gsap', () => {
      throw new Error('offline')
    })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(defineComponent({ render: () => withDirectives(h('p', { style: 'visibility: inherit' }), [[motion.vReveal]]) }), { attachTo: document.body })
    const element = wrapper.element as HTMLElement
    expect(element.style.visibility).toBe('hidden')
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce())
    expect(element.style.visibility).toBe('inherit')
    vi.doUnmock('gsap')
    warn.mockRestore()
  })

  it('loads nothing for an empty list or with motion off', async () => {
    const load = vi.fn()
    vi.doMock('gsap', () => {
      load()
      throw new Error('asked')
    })
    await motion.motionEnter([], 'flip-x')
    await motion.motionLeave([], 'flip-x')
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    await motion.motionEnter(document.body, 'flip-x', { settings: { speed: 1, reducedMotion: 'none' } })
    await motion.motionLeave(document.body, 'flip-x', { settings: { speed: 1, reducedMotion: 'none' } })
    expect(load).not.toHaveBeenCalled()
    vi.doUnmock('gsap')
  })

  it('works without GSAP: says once what a preset needs and plays what the browser can', async () => {
    vi.resetModules()
    const bare = await import('../src/index.ts')
    const { loadGsap, useGsap } = await import('../src/gsap.ts')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await bare.motionEnter(document.body, 'pop')
    await bare.motionEnter(document.body, 'flip-x')
    expect(warn).toHaveBeenCalledOnce()
    expect(warn.mock.calls[0]![0]).toContain('pnpm add gsap')
    await expect(loadGsap()).rejects.toThrow('gsapEngine()')
    const setup = vi.fn()
    mount(defineComponent({ setup: () => {
      useGsap(setup)
      return () => h('p')
    } }))
    await flushPromises()
    expect(warn).toHaveBeenCalledTimes(2)
    expect(setup).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('takes the engine from the plugin', async () => {
    vi.resetModules()
    const bare = await import('../src/index.ts')
    const own = await import('../src/gsap.ts')
    createApp({}).use(bare.MomoMotion, { engine: own.gsapEngine() })
    expect(typeof (await own.loadGsap()).to).toBe('function')
  })

  it('does not load GSAP on the server', () => {
    vi.stubGlobal('window', undefined)
    const idle = vi.fn()
    vi.stubGlobal('requestIdleCallback', idle)
    createApp({}).use(motion.MomoMotion)
    expect(idle).not.toHaveBeenCalled()
  })

  it('hides a reveal until GSAP is there, so the content does not blink', async () => {
    const wrapper = mount(defineComponent({ render: () => withDirectives(h('section', [h('p', 'Hi')]), [[motion.vReveal, { children: true }]]) }), { attachTo: document.body })
    const section = wrapper.element as HTMLElement
    expect(section.style.visibility).toBe('hidden')
    await engine.loadScroll()
    await flushPromises()
    expect(section.style.visibility).toBe('')
    expect(engine.loadedGsap()?.getTweensOf(section.firstElementChild)).not.toHaveLength(0)
    wrapper.unmount()
  })

  it('drops the work of a component that is gone before GSAP loads', async () => {
    const setup = vi.fn()
    const wrapper = mount(defineComponent({
      setup: () => {
        gsap.useGsap(setup)
        return () => withDirectives(h('button'), [[motion.vMagnetic]])
      },
    }), { attachTo: document.body })
    const button = wrapper.element as HTMLElement
    wrapper.unmount()
    await engine.loadGsap()
    await flushPromises()
    expect(setup).not.toHaveBeenCalled()
    button.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' }))
    expect(button.style.transform).toBe('')
  })
})
