import type Lenis from 'lenis'
import type { LenisOptions, ScrollToOptions } from 'lenis'
import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import { loadScroll, reduced } from './engine.ts'
import type { gsap as Gsap } from './engine.ts'

export interface SmoothOptions extends LenisOptions {
  preventInside?: string
}

const LAG = { threshold: 500, adjusted: 33 }

const OVERLAYS = '[data-scope="dialog"], [data-scope="menu"], [data-scope="select"], [data-scope="combobox"], [data-scope="popover"], [data-lenis-prevent]'

const current = shallowRef<Lenis | null>(null)
let teardown: (() => void) | undefined
let starting: Promise<Lenis | null> | null = null

const locked = () => document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden'

export function startSmoothScroll(options: SmoothOptions = {}): Promise<Lenis | null> {
  if (current.value || reduced()) {
    return Promise.resolve(current.value)
  }
  if (starting) {
    return starting
  }
  const { preventInside = OVERLAYS, ...rest } = options
  const mine: Promise<Lenis | null> = Promise.all([import('lenis'), loadScroll()]).then(([{ default: Engine }, { gsap, ScrollTrigger }]) => {
    if (starting !== mine) {
      return null
    }
    starting = null
    return run(new Engine({ autoRaf: false, prevent: node => node.closest(preventInside) !== null, ...rest }), ScrollTrigger.update, gsap)
  })
  starting = mine
  return mine
}

function run(lenis: Lenis, update: () => void, gsap: typeof Gsap): Lenis {
  const tick = (time: number) => lenis.raf(time * 1000)
  lenis.on('scroll', update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  const lock = new MutationObserver(() => (locked() ? lenis.stop() : lenis.start()))
  lock.observe(document.body, { attributes: true, attributeFilter: ['style'] })
  lock.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  teardown = () => {
    lock.disconnect()
    gsap.ticker.remove(tick)
    gsap.ticker.lagSmoothing(LAG.threshold, LAG.adjusted)
    lenis.destroy()
  }
  current.value = lenis
  return lenis
}

export function stopSmoothScroll(): void {
  starting = null
  teardown?.()
  teardown = undefined
  current.value = null
}

export type ScrollTarget = number | string | HTMLElement

export interface SmoothScroll {
  lenis: Readonly<ShallowRef<Lenis | null>>
  scrollTo: (target: ScrollTarget, options?: ScrollToOptions) => void
  stop: () => void
  start: () => void
}

export function useSmoothScroll(): SmoothScroll {
  const scrollTo = (target: ScrollTarget, options: ScrollToOptions = {}) => {
    const lenis = current.value
    if (lenis) {
      lenis.scrollTo(target, options)
      return
    }
    const behavior = options.immediate || reduced() ? 'auto' : 'smooth'
    if (typeof target === 'number') {
      window.scrollTo({ top: target + (options.offset ?? 0), behavior })
      return
    }
    const element = typeof target === 'string' ? document.querySelector(target) : target
    element?.scrollIntoView({ behavior, block: 'start' })
  }
  return {
    lenis: current,
    scrollTo,
    stop: () => current.value?.stop(),
    start: () => current.value?.start(),
  }
}
