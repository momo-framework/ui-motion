import type Lenis from 'lenis'
import type { LenisOptions, ScrollToOptions } from 'lenis'
import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import { loadedScrollTrigger } from './engine.ts'
import { systemReduced } from './tokens.ts'

export interface SmoothOptions extends Omit<LenisOptions, 'autoRaf'> {
  preventInside?: string
}

const OVERLAYS = '[data-scope="dialog"], [data-scope="menu"], [data-scope="select"], [data-scope="combobox"], [data-scope="popover"], [data-lenis-prevent]'

const current = shallowRef<Lenis | null>(null)
let teardown: (() => void) | undefined
let starting: Promise<Lenis | null> | null = null
let held = false
let wanted: SmoothOptions | null = null
let unwatch: (() => void) | undefined

const locked = () => document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden'

const warn = (error: unknown) => console.warn('[Momo] motion: smooth scroll did not load, the native scroll stays.', error)

const follow = () => {
  const lenis = current.value
  if (lenis) {
    if (held || locked()) {
      lenis.stop()
    }
    else {
      lenis.start()
    }
  }
}

export function startSmoothScroll(options: SmoothOptions = {}): Promise<Lenis | null> {
  if (current.value) {
    return Promise.resolve(current.value)
  }
  if (starting) {
    return starting
  }
  wanted = options
  watchMotion()
  return launch(options)
}

function launch(options: SmoothOptions): Promise<Lenis | null> {
  if (systemReduced()) {
    return Promise.resolve(null)
  }
  const mine: Promise<Lenis | null> = import('lenis').then(({ default: Engine }) => {
    if (starting !== mine) {
      return null
    }
    starting = null
    const { preventInside = OVERLAYS, ...rest } = options
    return systemReduced() ? null : run(new Engine({ prevent: node => node.closest(preventInside) !== null, ...rest, autoRaf: false }))
  }).catch((error: unknown) => {
    if (starting === mine) {
      starting = null
    }
    throw error
  })
  starting = mine
  return mine
}

function watchMotion(): void {
  if (unwatch) {
    return
  }
  const query = matchMedia('(prefers-reduced-motion: reduce)')
  const change = () => {
    if (query.matches) {
      halt()
    }
    else if (wanted && !current.value && !starting) {
      launch(wanted).catch(warn)
    }
  }
  query.addEventListener('change', change)
  unwatch = () => query.removeEventListener('change', change)
}

function run(lenis: Lenis): Lenis {
  let frame = 0
  const tick = (time: number) => {
    lenis.raf(time)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  lenis.on('scroll', () => loadedScrollTrigger()?.update())
  const lock = new MutationObserver(follow)
  lock.observe(document.body, { attributes: true, attributeFilter: ['style'] })
  lock.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  teardown = () => {
    lock.disconnect()
    cancelAnimationFrame(frame)
    lenis.destroy()
  }
  current.value = lenis
  follow()
  return lenis
}

function halt(): void {
  starting = null
  teardown?.()
  teardown = undefined
  current.value = null
}

export function stopSmoothScroll(): void {
  halt()
  held = false
  wanted = null
  unwatch?.()
  unwatch = undefined
}

const owners = new Set<symbol>()

export function smoothScroll(options: SmoothOptions = {}): () => () => void {
  return () => {
    const owner = Symbol('smooth')
    owners.add(owner)
    startSmoothScroll(options).catch(warn)
    return () => {
      if (owners.delete(owner) && owners.size === 0) {
        stopSmoothScroll()
      }
    }
  }
}

export type ScrollTarget = number | string | HTMLElement

export interface SmoothScroll {
  lenis: Readonly<ShallowRef<Lenis | null>>
  scrollTo: (target: ScrollTarget, options?: ScrollToOptions) => void
  stop: () => void
  start: () => void
}

const lengthOf = (value: string) => Number.parseFloat(value) || 0

function topOf(target: ScrollTarget): number | undefined {
  if (typeof target === 'number') {
    return target
  }
  const element = typeof target === 'string' ? document.querySelector(target) : target
  if (!element) {
    return undefined
  }
  const margin = lengthOf(getComputedStyle(element).scrollMarginTop)
  const padding = lengthOf(getComputedStyle(document.documentElement).scrollPaddingTop)
  return element.getBoundingClientRect().top + window.scrollY - margin - padding
}

const hold = (value: boolean) => () => {
  held = value
  follow()
}

export function useSmoothScroll(): SmoothScroll {
  const scrollTo = (target: ScrollTarget, options: ScrollToOptions = {}) => {
    const lenis = current.value
    if (lenis) {
      lenis.scrollTo(target, options)
      return
    }
    const top = topOf(target)
    if (top !== undefined) {
      window.scrollTo({ top: top + (options.offset ?? 0), behavior: options.immediate || systemReduced() ? 'auto' : 'smooth' })
    }
  }
  return { lenis: current, scrollTo, stop: hold(true), start: hold(false) }
}
