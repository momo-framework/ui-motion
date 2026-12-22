import { easeOf, loadedGsap, warmGsap } from './engine.ts'
import type { gsap } from './engine.ts'
import { canAnimate, cssEase, frameOf, isNative, playNative } from './native.ts'
import type { NativeRun, Playing } from './native.ts'
import { motionPreset } from './presets.ts'
import type { MotionPreset, PresetContext, Vars, VarsOf } from './presets.ts'
import { settings as shared } from './settings.ts'
import type { MotionSettings } from './settings.ts'
import { durationOf, reduced } from './tokens.ts'

export type PresetInput = string | MotionPreset

export type Targets = Element | Element[] | NodeListOf<Element> | HTMLCollection

export interface PlayOptions {
  duration?: number
  delay?: number
  ease?: string
  stagger?: number
  placement?: string
  settings?: MotionSettings
}

const KEEP = new Set(['transformOrigin', 'transformPerspective', 'overflow'])
const ZERO = new Set(['x', 'y', 'z', 'xPercent', 'yPercent', 'rotation', 'rotate', 'rotationX', 'rotationY', 'skewX', 'skewY'])
const ONE = new Set(['opacity', 'autoAlpha', 'scale', 'scaleX', 'scaleY'])
const LEAVE_PACE = 0.8

export function resolvePreset(input: PresetInput, settings: MotionSettings = shared): MotionPreset {
  return typeof input === 'string' ? settings.presets?.[input] ?? motionPreset(input) : input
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

const keysOf = (...sets: Vars[]): string[] => [...new Set(sets.flatMap(Object.keys))]

const propertyOf = (key: string): string => {
  if (ZERO.has(key) || key.startsWith('scale') || key === 'transformPerspective') {
    return 'transform'
  }
  return key === 'autoAlpha' ? 'opacity' : key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
}

const playing = new WeakMap<Element, Playing>()
const written = new WeakMap<Element, Map<string, [key: string, value: string, priority: string]>>()

export function rememberInline(list: Element[], keys: string[]): void {
  for (const element of list) {
    const { style } = element as HTMLElement
    const own = written.get(element) ?? new Map<string, [string, string, string]>()
    for (const key of keys) {
      const name = propertyOf(key)
      if (!own.has(name)) {
        own.set(name, [key, style.getPropertyValue(name), style.getPropertyPriority(name)])
      }
    }
    written.set(element, own)
  }
}

export function restoreInline(list: Element[]): void {
  for (const element of list) {
    const own = written.get(element)
    if (own) {
      written.delete(element)
      loadedGsap()?.set(element, { clearProps: [...own.values()].map(([key]) => key).join(',') })
      for (const [name, [, value, priority]] of own) {
        ;(element as HTMLElement).style.setProperty(name, value, priority)
      }
    }
  }
}

export function stopMotion(targets: Targets): void {
  for (const element of listOf(targets)) {
    playing.get(element)?.stop()
    playing.delete(element)
  }
}

interface Timing {
  duration: number
  delay: number
  stagger: number
}

function native(list: Element[], run: Omit<NativeRun, 'delay' | 'duration'>, { duration, delay, stagger }: Timing): Promise<void> {
  restoreInline(list)
  return Promise.all(list.map((element, at) => new Promise<void>((resolve) => {
    playing.set(element, playNative(element, { ...run, duration, delay: delay + at * stagger }, playing.get(element), resolve))
  }))).then(() => undefined)
}

function withGsap(list: Element[], keys: string[], restore: boolean, make: (vars: Vars) => gsap.core.Tween): Promise<void> {
  return new Promise((resolve) => {
    let active = true
    const finish = (complete: boolean) => {
      if (active) {
        active = false
        if (restore && complete) {
          restoreInline(list)
        }
        resolve()
      }
    }
    stopMotion(list)
    rememberInline(list, keys)
    const tween = make({ onComplete: () => finish(true), onInterrupt: () => finish(false) })
    const mine: Playing = {
      keys: [],
      running: () => active,
      stop: () => {
        tween.kill()
        finish(false)
      },
    }
    list.forEach(element => playing.set(element, mine))
  })
}

const nativeKeys = (vars: Vars): Vars => Object.fromEntries(Object.entries(vars).filter(([key, value]) => isNative({ [key]: value })))

interface Step {
  way: 'enter' | 'leave'
  from?: Vars
  to: Vars
  timing: Timing
  ease: string
  settings: MotionSettings
}

function play(list: Element[], first: Element, { way, from, to, timing, ease, settings }: Step): Promise<void> {
  const hold = way === 'leave'
  const calm = reduced(settings)
  if (calm && settings.reducedMotion === 'none') {
    stopMotion(list)
    restoreInline(list)
    return Promise.resolve()
  }
  const step = calm ? { from: hold ? undefined : { opacity: 0 }, to: hold ? { opacity: 0 } : {}, timing: { duration: durationOf('fast', first, settings), delay: 0, stagger: 0 }, ease: 'easing' } : { from, to, timing, ease }
  const easing = cssEase(step.ease, first)
  const engine = loadedGsap()
  const fits = easing !== undefined && isNative({ ...step.from, ...step.to })
  if (canAnimate(first) && (fits || !engine)) {
    if (!fits) {
      warmGsap()
    }
    return native(list, { from: step.from && frameOf(nativeKeys(step.from), first), to: frameOf(nativeKeys(step.to), first), easing: easing ?? cssEase(hold ? 'exit' : 'enter', first) as string, hold }, step.timing)
  }
  if (!engine) {
    warmGsap()
    return Promise.resolve()
  }
  const vars = { ...step.timing, ease: easeOf(step.ease, first) }
  const end = step.from ? { ...endOf(step.from), ...step.to } : step.to
  return withGsap(list, keysOf(step.from ?? {}, end), !hold, ends => (step.from ? engine.fromTo(list, step.from, { ...end, ...vars, ...ends }) : engine.to(list, { ...end, ...vars, ...ends })))
}

export function enter(targets: Targets, input: PresetInput, options: PlayOptions = {}): Promise<void> {
  const list = listOf(targets)
  const [first] = list
  if (!first) {
    return Promise.resolve()
  }
  const { settings = shared } = options
  const preset = resolvePreset(input, settings)
  const context = contextOf(first, options.placement)
  return play(list, first, {
    way: 'enter',
    from: varsOf(preset.from, context),
    to: varsOf(preset.to, context),
    timing: { duration: options.duration ?? durationOf(preset.pace ?? 'normal', first, settings), delay: options.delay ?? 0, stagger: options.stagger ?? 0 },
    ease: options.ease ?? preset.ease ?? 'enter',
    settings,
  })
}

export function leave(targets: Targets, input: PresetInput, options: PlayOptions = {}): Promise<void> {
  const list = listOf(targets)
  const [first] = list
  if (!first) {
    return Promise.resolve()
  }
  const { settings = shared } = options
  const preset = resolvePreset(input, settings)
  return play(list, first, {
    way: 'leave',
    to: varsOf(preset.leave ?? preset.from, contextOf(first, options.placement)),
    timing: { duration: (options.duration ?? durationOf(preset.pace ?? 'normal', first, settings)) * LEAVE_PACE, delay: options.delay ?? 0, stagger: options.stagger ?? 0 },
    ease: options.ease ?? preset.leaveEase ?? 'exit',
    settings,
  })
}
