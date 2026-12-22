import { afterEach, describe, expect, it, vi } from 'vitest'
import { smoothScroll, startSmoothScroll, stopSmoothScroll, useSmoothScroll } from '../src/smooth.ts'

afterEach(() => {
  stopSmoothScroll()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const flush = () => new Promise(resolve => setTimeout(resolve, 0))

function system(matches: boolean) {
  const query = Object.assign(new EventTarget(), { matches })
  vi.stubGlobal('matchMedia', () => query)
  return (next: boolean) => {
    query.matches = next
    query.dispatchEvent(new Event('change'))
  }
}

describe('smooth scroll', () => {
  it('follows a change of reduced motion, while Lenis loads too', async () => {
    const change = system(false)
    const loading = startSmoothScroll()
    change(true)
    expect(await loading).toBeNull()
    expect(useSmoothScroll().lenis.value).toBeNull()
    change(false)
    await vi.waitFor(() => expect(useSmoothScroll().lenis.value).not.toBeNull())
    const running = useSmoothScroll().lenis.value
    change(false)
    expect(useSmoothScroll().lenis.value).toBe(running)
    change(true)
    expect(useSmoothScroll().lenis.value).toBeNull()
    stopSmoothScroll()
    change(false)
    await flush()
    expect(useSmoothScroll().lenis.value).toBeNull()
  })

  it('starts paused under an open dialog and keeps a pause the app asked for', async () => {
    document.body.style.overflow = 'hidden'
    const lenis = (await startSmoothScroll())!
    expect(lenis.isStopped).toBe(true)
    document.body.style.overflow = ''
    await flush()
    expect(lenis.isStopped).toBe(false)
    const { stop, start } = useSmoothScroll()
    stop()
    document.body.style.color = 'red'
    await flush()
    expect(lenis.isStopped).toBe(true)
    document.body.style.overflow = 'hidden'
    start()
    expect(lenis.isStopped).toBe(true)
  })

  it('stays off when motion was reduced without a word while Lenis loaded', async () => {
    const query = Object.assign(new EventTarget(), { matches: false })
    vi.stubGlobal('matchMedia', () => query)
    const loading = startSmoothScroll()
    query.matches = true
    expect(await loading).toBeNull()
  })

  it('moves Lenis once per frame whatever the options say', async () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (work: FrameRequestCallback) => frames.push(work))
    const lenis = (await startSmoothScroll({ autoRaf: true } as never))!
    const raf = vi.spyOn(lenis, 'raf').mockImplementation(() => {})
    expect(frames).toHaveLength(1)
    frames[0]!(16)
    expect(raf).toHaveBeenCalledTimes(1)
    expect(raf).toHaveBeenCalledWith(16)
    expect(frames).toHaveLength(2)
  })

  it('tells ScrollTrigger about a scroll only when the page has it', async () => {
    const { loadScroll } = await import('../src/engine.ts')
    const { ScrollTrigger } = await loadScroll()
    const update = vi.spyOn(ScrollTrigger, 'update').mockImplementation(() => {})
    const lenis = (await startSmoothScroll())!
    ;(lenis as unknown as { emitter: { emit: (name: string, value: unknown) => void } }).emitter.emit('scroll', lenis)
    expect(update).toHaveBeenCalled()
  })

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
    system(true)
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
    section.style.scrollMarginTop = '5px'
    vi.spyOn(section, 'getBoundingClientRect').mockReturnValue({ top: 300 } as DOMRect)
    document.body.append(section)
    scrollTo('#faq')
    expect(native).toHaveBeenLastCalledWith({ top: 295, behavior: 'smooth' })
    native.mockClear()
    document.documentElement.style.scrollPaddingTop = '10px'
    scrollTo('#faq', { offset: -60 })
    scrollTo(section, { offset: -60 })
    scrollTo('#missing')
    expect(native.mock.calls).toEqual([[{ top: 225, behavior: 'smooth' }], [{ top: 225, behavior: 'smooth' }]])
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

  it('warns and leaves the native scroll when Lenis fails, and starts on the next try', async () => {
    vi.resetModules()
    vi.doMock('lenis', () => {
      throw new Error('offline')
    })
    const fresh = await import('../src/smooth.ts')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    fresh.smoothScroll()()
    await vi.waitFor(() => expect(warn).toHaveBeenCalledOnce())
    const failed = fresh.startSmoothScroll()
    fresh.stopSmoothScroll()
    const newer = fresh.startSmoothScroll()
    expect(fresh.startSmoothScroll()).toBe(newer)
    await Promise.all([expect(failed).rejects.toThrow(), expect(newer).rejects.toThrow()])
    vi.doUnmock('lenis')
    vi.resetModules()
    expect(smoothScroll).toBeTypeOf('function')
  })
})
