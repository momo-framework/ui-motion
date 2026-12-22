import type { gsap } from 'gsap'
import type { CustomEase } from 'gsap/CustomEase'
import type { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SplitText } from 'gsap/SplitText'
import type { MotionEngine } from './source.ts'
import { isEaseToken, motionToken } from './tokens.ts'
import type { EaseToken } from './tokens.ts'

const EASE: Record<EaseToken, string> = { easing: 'power2.inOut', enter: 'expo.out', exit: 'power2.in' }
const eases = new Set<string>()

export const NO_ENGINE = 'Momo motion: this needs GSAP. Add it with "pnpm add gsap" and pass engine: gsapEngine() of @momo-framework/motion/gsap to MomoMotion.'

export interface ScrollPlugins {
  gsap: typeof gsap
  ScrollTrigger: typeof ScrollTrigger
}

let engine: typeof gsap | undefined
let ease: typeof CustomEase | undefined
let trigger: typeof ScrollTrigger | undefined

let source: MotionEngine | undefined

export function useEngine(engine: MotionEngine): void {
  source ??= engine
}

async function from<T>(part: keyof MotionEngine): Promise<T> {
  if (!source) {
    throw new Error(NO_ENGINE)
  }
  return await source[part]() as T
}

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
  const [main, custom] = await from<[typeof import('gsap'), typeof import('gsap/CustomEase')]>('core')
  main.gsap.registerPlugin(custom.CustomEase)
  ease = custom.CustomEase
  engine = main.gsap
  return main.gsap
})

export const loadScroll = once(async (): Promise<ScrollPlugins> => {
  const [main, plugin] = await Promise.all([loadGsap(), from<typeof import('gsap/ScrollTrigger')>('scroll')])
  main.registerPlugin(plugin.ScrollTrigger)
  trigger = plugin.ScrollTrigger
  return { gsap: main, ScrollTrigger: plugin.ScrollTrigger }
})

export const loadSplit = once(async (): Promise<typeof SplitText> => {
  const [main, plugin] = await Promise.all([loadGsap(), from<typeof import('gsap/SplitText')>('split')])
  main.registerPlugin(plugin.SplitText)
  return plugin.SplitText
})

export const loadedGsap = (): typeof gsap | undefined => engine

export const loadedScrollTrigger = (): typeof ScrollTrigger | undefined => trigger

let told = false

export function warmGsap(): void {
  if (!source && !told) {
    told = true
    console.warn(NO_ENGINE)
  }
  loadGsap().catch(() => undefined)
}

export function preloadGsap(): void {
  const idle = globalThis.requestIdleCallback ?? ((work: () => void) => setTimeout(work, 1))
  idle(warmGsap)
}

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

export type { gsap, ScrollTrigger, SplitText }
