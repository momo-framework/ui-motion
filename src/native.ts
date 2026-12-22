import type { Vars } from './presets.ts'
import { isEaseToken, motionToken } from './tokens.ts'
import type { EaseToken } from './tokens.ts'

const SIZES = ['width', 'height'] as const
const LENGTHS = new Set<string>([...SIZES, 'paddingBlock', 'paddingInline', 'marginBlock', 'marginInline'])
const PLAIN = new Set(['filter', 'clipPath'])
const STEADY = new Set(['overflow', 'transformOrigin'])
const MOVES = new Set(['x', 'y', 'xPercent', 'yPercent', 'scale', 'scaleX', 'scaleY', 'rotation', 'rotate', 'opacity', 'autoAlpha'])

const TOKENS: Record<EaseToken, string> = { easing: 'cubic-bezier(0.65, 0, 0.35, 1)', enter: 'cubic-bezier(0.16, 1, 0.3, 1)', exit: 'cubic-bezier(0.32, 0, 0.67, 0)' }

const curves = (inward: string, outward: string, both: string) => ({ in: inward, out: outward, inOut: both })

const CURVES: Record<string, { in: string, out: string, inOut: string }> = {
  sine: curves('0.12, 0, 0.39, 0', '0.61, 1, 0.88, 1', '0.37, 0, 0.63, 1'),
  power1: curves('0.11, 0, 0.5, 0', '0.5, 1, 0.89, 1', '0.45, 0, 0.55, 1'),
  power2: curves('0.32, 0, 0.67, 0', '0.33, 1, 0.68, 1', '0.65, 0, 0.35, 1'),
  power3: curves('0.5, 0, 0.75, 0', '0.25, 1, 0.5, 1', '0.76, 0, 0.24, 1'),
  power4: curves('0.64, 0, 0.78, 0', '0.22, 1, 0.36, 1', '0.83, 0, 0.17, 1'),
  expo: curves('0.7, 0, 0.84, 0', '0.16, 1, 0.3, 1', '0.87, 0, 0.13, 1'),
  circ: curves('0.55, 0, 1, 0.45', '0, 0.55, 0.45, 1', '0.85, 0, 0.15, 1'),
}

const CSS_EASE = /^(?:linear|ease|ease-in|ease-out|ease-in-out|(?:cubic-bezier|linear|steps)\(.+\))$/

export function cssEase(name: string, element?: Element): string | undefined {
  if (isEaseToken(name)) {
    const own = motionToken(name, element)
    return CSS_EASE.test(own) ? own : TOKENS[name]
  }
  if (name === 'none') {
    return 'linear'
  }
  if (CSS_EASE.test(name)) {
    return name
  }
  const [family = '', way = 'out'] = name.split('.')
  const curve = Object.hasOwn(CURVES, family) ? CURVES[family]?.[way as 'in' | 'out' | 'inOut'] : undefined
  return curve && `cubic-bezier(${curve})`
}

const simple = (value: unknown) => typeof value === 'number' || typeof value === 'string'

export const isNative = (vars: Vars): boolean => Object.entries(vars).every(([key, value]) => simple(value) && (MOVES.has(key) || LENGTHS.has(key) || PLAIN.has(key) || STEADY.has(key)))

export const canAnimate = (element: Element): boolean => typeof element.animate === 'function'

const px = (value: unknown) => (typeof value === 'number' ? `${value}px` : String(value))

function along(vars: Vars, axis: 'x' | 'y'): string {
  const [shift, percent] = [vars[axis], vars[`${axis}Percent`]]
  if (percent === undefined) {
    return px(shift ?? 0)
  }
  return shift === undefined ? `${percent}%` : `calc(${px(shift)} + ${percent}%)`
}

export function frameOf(vars: Vars, element: Element): Keyframe {
  const frame: Keyframe = {}
  const has = (...keys: string[]) => keys.some(key => vars[key] !== undefined)
  if (has('x', 'y', 'xPercent', 'yPercent')) {
    frame.translate = `${along(vars, 'x')} ${along(vars, 'y')}`
  }
  if (has('scale', 'scaleX', 'scaleY')) {
    frame.scale = `${vars.scaleX ?? vars.scale ?? 1} ${vars.scaleY ?? vars.scale ?? 1}`
  }
  if (has('rotation', 'rotate')) {
    const turn = vars.rotation ?? vars.rotate
    frame.rotate = typeof turn === 'number' ? `${turn}deg` : String(turn)
  }
  if (has('opacity', 'autoAlpha')) {
    frame.opacity = String(vars.opacity ?? vars.autoAlpha)
  }
  for (const [key, value] of Object.entries(vars)) {
    if (LENGTHS.has(key)) {
      frame[key] = value === 'auto' ? getComputedStyle(element).getPropertyValue(key) : px(value)
    }
    else if (PLAIN.has(key) || STEADY.has(key)) {
      frame[key] = String(value)
    }
  }
  return frame
}

export interface NativeRun {
  from?: Keyframe
  to?: Keyframe
  duration: number
  delay: number
  easing: string
  hold: boolean
}

const dashed = (key: string) => key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)

const nowOf = (element: Element, keys: string[]): Keyframe => {
  if (keys.length === 0) {
    return {}
  }
  const style = getComputedStyle(element)
  return Object.fromEntries(keys.map(key => [key, style.getPropertyValue(dashed(key))]))
}

const steadyOf = (from: Keyframe, to: Keyframe) => Object.fromEntries(Object.entries({ ...from, ...to }).filter(([key]) => STEADY.has(key)))

export interface Playing {
  keys: string[]
  running: () => boolean
  stop: () => void
}

export function playNative(element: Element, { from = {}, to = {}, duration, delay, easing, hold }: NativeRun, before: Playing | undefined, done: () => void): Playing {
  const keys = [...new Set([...Object.keys(from), ...Object.keys(to)])]
  const sizes = SIZES.filter(key => key in to && !(key in from))
  const start = before?.running() ? { ...from, ...nowOf(element, [...new Set([...before.keys, ...keys])]) } : { ...nowOf(element, sizes), ...from }
  before?.stop()
  const steady = steadyOf(from, to)
  const animation = element.animate([{ ...start, ...steady, offset: 0 }, { ...to, ...steady, offset: 1 }], { duration: duration * 1000, delay: delay * 1000, easing, fill: hold ? 'both' : 'backwards' })
  let active = true
  const settle = () => {
    if (active) {
      active = false
      clearTimeout(guard)
      done()
    }
  }
  const guard = setTimeout(() => {
    animation.finish()
    settle()
  }, (duration + delay) * 1000 + 100)
  animation.onfinish = settle
  return {
    keys: Object.keys(start),
    running: () => active,
    stop: () => {
      animation.onfinish = null
      animation.cancel()
      settle()
    },
  }
}
