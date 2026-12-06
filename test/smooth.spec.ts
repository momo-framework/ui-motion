import { afterEach, describe, expect, it, vi } from 'vitest'
import { startSmoothScroll, stopSmoothScroll, useSmoothScroll } from '../src/index.ts'

afterEach(() => {
  stopSmoothScroll()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

describe('smooth scroll', () => {
  it('starts Lenis once, pauses it while the kit locks the page and stops it', async () => {
    const lenis = (await startSmoothScroll({ lerp: 0.2 }))!
    expect(await startSmoothScroll()).toBe(lenis)
    expect(useSmoothScroll().lenis.value).toBe(lenis)
    document.body.style.overflow = 'hidden'
    await flush()
    expect(lenis.isStopped).toBe(true)
    document.body.style.overflow = ''
    await flush()
    expect(lenis.isStopped).toBe(false)
    document.documentElement.style.overflow = 'hidden'
    await flush()
    expect(lenis.isStopped).toBe(true)
    stopSmoothScroll()
    expect(useSmoothScroll().lenis.value).toBeNull()
  })

  it('starts once for callers that ask together and not at all when stopped while loading', async () => {
    const first = startSmoothScroll()
    expect(startSmoothScroll()).toBe(first)
    stopSmoothScroll()
    expect(await first).toBeNull()
    expect(useSmoothScroll().lenis.value).toBeNull()

    const late = startSmoothScroll()
    const again = startSmoothScroll()
    stopSmoothScroll()
    const fresh = startSmoothScroll()
    expect(await late).toBeNull()
    expect(await again).toBeNull()
    expect(await fresh).toBe(useSmoothScroll().lenis.value)
  })

  it('leaves scroll alone inside overlays and with reduced motion', async () => {
    const lenis = (await startSmoothScroll())!
    const dialog = document.createElement('div')
    dialog.dataset.scope = 'dialog'
    const inner = document.createElement('p')
    dialog.append(inner)
    expect(lenis.options.prevent!(inner)).toBe(true)
    expect(lenis.options.prevent!(document.body)).toBe(false)
    stopSmoothScroll()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(await startSmoothScroll()).toBeNull()
  })

  it('scrolls through Lenis or natively without it', async () => {
    const native = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { scrollTo, stop, start } = useSmoothScroll()
    scrollTo(100, { offset: 10 })
    expect(native).toHaveBeenCalledWith({ top: 110, behavior: 'smooth' })
    scrollTo(0, { immediate: true })
    expect(native).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' })
    const section = document.createElement('section')
    section.id = 'faq'
    section.scrollIntoView = vi.fn()
    document.body.append(section)
    scrollTo('#faq')
    scrollTo(section)
    scrollTo('#missing')
    expect(section.scrollIntoView).toHaveBeenCalledTimes(2)
    stop()
    start()

    const lenis = (await startSmoothScroll())!
    const smooth = vi.spyOn(lenis, 'scrollTo')
    scrollTo('#faq')
    expect(smooth).toHaveBeenCalledWith('#faq', {})
    stop()
    expect(lenis.isStopped).toBe(true)
    start()
    expect(lenis.isStopped).toBe(false)
  })
})
