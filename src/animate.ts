import { durationOf, easeOf, loadGsap, loadedGsap, reduced, settings } from './engine.ts'
import { motionPreset } from './presets.ts'
import type { MotionPreset, PresetContext, Vars, VarsOf } from './presets.ts'

export type PresetInput = string | MotionPreset

export type Targets = Element | Element[] | NodeListOf<Element> | HTMLCollection

export interface PlayOptions {
  duration?: number
  delay?: number
  ease?: string
  stagger?: number
  placement?: string
}

const KEEP = new Set(['transformOrigin', 'transformPerspective', 'overflow'])
const ZERO = new Set(['x', 'y', 'z', 'xPercent', 'yPercent', 'rotation', 'rotate', 'rotationX', 'rotationY', 'skewX', 'skewY'])
const ONE = new Set(['opacity', 'autoAlpha', 'scale', 'scaleX', 'scaleY'])

export function resolvePreset(input: PresetInput): MotionPreset {
  return typeof input === 'string' ? motionPreset(input) : input
}

export function listOf(targets: Targets): Element[] {
  return targets instanceof Element ? [targets] : [...targets]
}

export function contextOf(element: Element, placement?: string): PresetContext {
  return { element, rtl: getComputedStyle(element).direction === 'rtl', placement }
}

export function varsOf(vars: VarsOf | undefined, context: PresetContext): Vars {
  return typeof vars === 'function' ? vars(context) : { ...vars }
}

function endOf(from: Vars): Vars {
  const end: Vars = {}
  for (const [key, value] of Object.entries(from)) {
    end[key] = KEEP.has(key) ? value : ZERO.has(key) ? 0 : ONE.has(key) ? 1 : undefined
  }
  return Object.fromEntries(Object.entries(end).filter(([, value]) => value !== undefined))
}

function cleared(...sets: Vars[]): string {
  return [...new Set(sets.flatMap(Object.keys))].join(',')
}

export function enter(targets: Targets, input: PresetInput, options: PlayOptions = {}): Promise<void> {
  const list = listOf(targets)
  const [first] = list
  const gsap = loadedGsap()
  if (!first || !gsap) {
    void loadGsap()
    return Promise.resolve()
  }
  const preset = resolvePreset(input)
  const context = contextOf(first, options.placement)
  const from = varsOf(preset.from, context)
  const to = { ...endOf(from), ...varsOf(preset.to, context) }
  gsap.killTweensOf(list)
  if (reduced()) {
    return settings.reducedMotion === 'none'
      ? Promise.resolve(void gsap.set(list, { clearProps: cleared(from, to) }))
      : new Promise(resolve => gsap.fromTo(list, { opacity: 0 }, { opacity: 1, duration: durationOf('fast'), clearProps: cleared(from, to, { opacity: 0 }), onComplete: resolve, onInterrupt: resolve }))
  }
  return new Promise((resolve) => {
    gsap.fromTo(list, from, {
      ...to,
      duration: options.duration ?? durationOf(preset.pace ?? 'normal'),
      delay: options.delay,
      ease: easeOf(options.ease ?? preset.ease ?? 'enter'),
      stagger: options.stagger,
      clearProps: cleared(from, to),
      onComplete: resolve,
      onInterrupt: resolve,
    })
  })
}

export function leave(targets: Targets, input: PresetInput, options: PlayOptions = {}): Promise<void> {
  const list = listOf(targets)
  const [first] = list
  const gsap = loadedGsap()
  if (!first || !gsap) {
    void loadGsap()
    return Promise.resolve()
  }
  const preset = resolvePreset(input)
  const vars = varsOf(preset.leave ?? preset.from, contextOf(first, options.placement))
  gsap.killTweensOf(list)
  if (reduced()) {
    return settings.reducedMotion === 'none'
      ? Promise.resolve()
      : new Promise(resolve => gsap.to(list, { opacity: 0, duration: durationOf('fast'), onComplete: resolve, onInterrupt: resolve }))
  }
  return new Promise((resolve) => {
    gsap.to(list, {
      ...vars,
      duration: (options.duration ?? durationOf(preset.pace ?? 'normal')) * 0.8,
      delay: options.delay,
      ease: easeOf(options.ease ?? preset.leaveEase ?? 'exit'),
      stagger: options.stagger,
      onComplete: resolve,
      onInterrupt: resolve,
    })
  })
}
