import type { gsap } from 'gsap'
import type { CustomEase } from 'gsap/CustomEase'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SplitText } from 'gsap/SplitText'

export type ReducedMotion = 'fade' | 'none' | 'full'

export type Pace = 'fast' | 'normal' | 'slow'

export type EaseToken = 'easing' | 'enter' | 'exit'

export interface MotionSettings {
  reducedMotion: ReducedMotion
  speed: number
}

export const settings: MotionSettings = { reducedMotion: 'fade', speed: 1 }

const PACE: Record<Pace, number> = { fast: 0.15, normal: 0.25, slow: 0.45 }
const EASE: Record<EaseToken, string> = { easing: 'power2.inOut', enter: 'expo.out', exit: 'power2.in' }
const eases = new Set<string>()
export interface ScrollPlugins {
  gsap: typeof gsap
  ScrollTrigger: typeof ScrollTrigger
  SplitText: typeof SplitText
}

let engine: typeof gsap | undefined
let ease: typeof CustomEase | undefined
let core: Promise<typeof gsap> | undefined
let scroll: Promise<ScrollPlugins> | undefined

export function loadGsap(): Promise<typeof gsap> {
  core ??= Promise.all([import('gsap'), import('gsap/CustomEase')]).then(([main, custom]) => {
    main.gsap.registerPlugin(custom.CustomEase)
    ease = custom.CustomEase
    engine = main.gsap
    return main.gsap
  })
  return core
}

export function loadedGsap(): typeof gsap | undefined {
  return engine
}

export function preloadGsap(): void {
  const idle = globalThis.requestIdleCallback ?? ((work: () => void) => setTimeout(work, 1))
  idle(() => void loadGsap())
}

export function loadScroll(): Promise<ScrollPlugins> {
  scroll ??= Promise.all([loadGsap(), import('gsap/ScrollTrigger'), import('gsap/SplitText')]).then(([main, trigger, split]) => {
    main.registerPlugin(trigger.ScrollTrigger, split.SplitText)
    return { gsap: main, ScrollTrigger: trigger.ScrollTrigger, SplitText: split.SplitText }
  })
  return scroll
}

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--m-motion-${name}`).trim()
}

export function durationOf(pace: Pace): number {
  const raw = token(pace)
  const value = Number.parseFloat(raw)
  const seconds = Number.isFinite(value) ? (raw.endsWith('ms') ? value / 1000 : value) : PACE[pace]
  return seconds / settings.speed
}

export function easeOf(name: string): string {
  if (!(name in EASE)) {
    return name
  }
  const points = /^cubic-bezier\(([^)]+)\)$/.exec(token(name))?.[1]?.replace(/\s+/g, '')
  if (!points) {
    return EASE[name as EaseToken]
  }
  if (!ease) {
    return EASE[name as EaseToken]
  }
  const id = `momo-${points}`
  if (!eases.has(id)) {
    ease.create(id, points)
    eases.add(id)
  }
  return id
}

export function reduced(): boolean {
  return settings.reducedMotion !== 'full' && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

export type { gsap, ScrollTrigger, SplitText }
