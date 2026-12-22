import { settings } from './settings.ts'
import type { MotionSettings } from './settings.ts'

export type Pace = 'fast' | 'normal' | 'slow'

export type EaseToken = 'easing' | 'enter' | 'exit'

const PACE: Record<Pace, number> = { fast: 0.15, normal: 0.25, slow: 0.45 }

export function motionToken(name: string, element: Element = document.documentElement): string {
  return getComputedStyle(element).getPropertyValue(`--m-motion-${name}`).trim()
}

export function durationOf(pace: Pace, element?: Element, { speed }: MotionSettings = settings): number {
  const raw = motionToken(pace, element)
  const value = Number.parseFloat(raw)
  const seconds = Number.isFinite(value) ? (raw.endsWith('ms') ? value / 1000 : value) : PACE[pace]
  return seconds / speed
}

export const isEaseToken = (name: string): name is EaseToken => name === 'easing' || name === 'enter' || name === 'exit'

export const systemReduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function reduced({ reducedMotion }: MotionSettings = settings): boolean {
  return reducedMotion !== 'full' && systemReduced()
}
