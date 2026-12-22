import type { gsap } from 'gsap'
import type { CustomEase } from 'gsap/CustomEase'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SplitText } from 'gsap/SplitText'
import { settings } from './settings.ts'
import type { MotionSettings } from './settings.ts'

export type Pace = 'fast' | 'normal' | 'slow'

export type EaseToken = 'easing' | 'enter' | 'exit'

const PACE: Record<Pace, number> = { fast: 0.15, normal: 0.25, slow: 0.45 }
const EASE: Record<EaseToken, string> = { easing: 'power2.inOut', enter: 'expo.out', exit: 'power2.in' }
const eases = new Set<string>()

export interface ScrollPlugins {
  gsap: typeof gsap
  ScrollTrigger: typeof ScrollTrigger
}

let engine: typeof gsap | undefined
let ease: typeof CustomEase | undefined
let trigger: typeof ScrollTrigger | undefined

function once<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined
  return () => {
    if (!pending) {
      const mine = load()
      pending = mine
      mine.catch(() => {
        pending = undefined
      })
    }
    return pending
  }
}

export const loadGsap = once(async (): Promise<typeof gsap> => {
  const [main, custom] = await Promise.all([import('gsap'), import('gsap/CustomEase')])
  main.gsap.registerPlugin(custom.CustomEase)
  ease = custom.CustomEase
  engine = main.gsap
  return main.gsap
})

export const loadScroll = once(async (): Promise<ScrollPlugins> => {
  const [main, plugin] = await Promise.all([loadGsap(), import('gsap/ScrollTrigger')])
  main.registerPlugin(plugin.ScrollTrigger)
  trigger = plugin.ScrollTrigger
  return { gsap: main, ScrollTrigger: plugin.ScrollTrigger }
})

export const loadSplit = once(async (): Promise<typeof SplitText> => {
  const [main, plugin] = await Promise.all([loadGsap(), import('gsap/SplitText')])
  main.registerPlugin(plugin.SplitText)
  return plugin.SplitText
})

export const loadedGsap = (): typeof gsap | undefined => engine

export const loadedScrollTrigger = (): typeof ScrollTrigger | undefined => trigger

export const warmGsap = (): void => void loadGsap().catch(() => undefined)

export function preloadGsap(): void {
  const idle = globalThis.requestIdleCallback ?? ((work: () => void) => setTimeout(work, 1))
  idle(warmGsap)
}

export function motionToken(name: string, element: Element = document.documentElement): string {
  return getComputedStyle(element).getPropertyValue(`--m-motion-${name}`).trim()
}

export function durationOf(pace: Pace, element?: Element, { speed }: MotionSettings = settings): number {
  const raw = motionToken(pace, element)
  const value = Number.parseFloat(raw)
  const seconds = Number.isFinite(value) ? (raw.endsWith('ms') ? value / 1000 : value) : PACE[pace]
  return seconds / speed
}

export const isEaseToken = (name: string): name is EaseToken => Object.hasOwn(EASE, name)

export function easeOf(name: string, element?: Element): string {
  if (!isEaseToken(name)) {
    return name
  }
  const points = /^cubic-bezier\(([^)]+)\)$/.exec(motionToken(name, element))?.[1]?.replace(/\s+/g, '')
  if (!points || !ease) {
    return EASE[name]
  }
  const id = `momo-${points}`
  if (!eases.has(id)) {
    ease.create(id, points)
    eases.add(id)
  }
  return id
}

export const systemReduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function reduced({ reducedMotion }: MotionSettings = settings): boolean {
  return reducedMotion !== 'full' && systemReduced()
}

export type { gsap, ScrollTrigger, SplitText }
