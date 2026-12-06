import type { gsap } from 'gsap'
import type { EaseToken, Pace } from './engine.ts'

export interface PresetContext {
  element: Element
  rtl: boolean
  placement?: string
}

export type Vars = gsap.TweenVars

export type VarsOf = Vars | ((context: PresetContext) => Vars)

export interface MotionPreset {
  from: VarsOf
  to?: VarsOf
  leave?: VarsOf
  pace?: Pace
  ease?: EaseToken | string
  leaveEase?: EaseToken | string
}

const start = (context: PresetContext, value: number) => (context.rtl ? -value : value)

const clip = (from: string | ((context: PresetContext) => string), to = 'inset(0% 0% 0% 0%)'): MotionPreset => ({
  from: typeof from === 'string' ? { clipPath: from } : context => ({ clipPath: from(context) }),
  to: { clipPath: to },
  pace: 'slow',
  ease: 'expo.inOut',
})

const blur = (extra: Vars): MotionPreset => ({ from: { opacity: 0, filter: 'blur(12px)', ...extra }, to: { filter: 'blur(0px)' } })

const builtIn = {
  'none': { from: {}, pace: 'fast' },
  'fade': { from: { opacity: 0 }, ease: 'easing' },
  'fade-up': { from: { opacity: 0, y: 24 } },
  'fade-down': { from: { opacity: 0, y: -24 } },
  'fade-left': { from: { opacity: 0, x: 24 } },
  'fade-right': { from: { opacity: 0, x: -24 } },
  'fade-start': { from: context => ({ opacity: 0, x: start(context, 24) }) },
  'fade-end': { from: context => ({ opacity: 0, x: start(context, -24) }) },
  'slide-up': { from: { yPercent: 100 } },
  'slide-down': { from: { yPercent: -100 } },
  'slide-left': { from: { xPercent: 100 } },
  'slide-right': { from: { xPercent: -100 } },
  'slide-start': { from: context => ({ xPercent: start(context, 100) }) },
  'slide-end': { from: context => ({ xPercent: start(context, -100) }) },
  'scale': { from: { opacity: 0, scale: 0.96 } },
  'scale-up': { from: { opacity: 0, scale: 0.8 } },
  'scale-down': { from: { opacity: 0, scale: 1.1 } },
  'zoom-in': { from: { opacity: 0, scale: 0.5 }, pace: 'slow' },
  'zoom-out': { from: { opacity: 0, scale: 1.5 }, pace: 'slow' },
  'pop': { from: { opacity: 0, scale: 0.85 }, ease: 'back.out(1.7)' },
  'blur': blur({}),
  'blur-up': blur({ y: 24 }),
  'blur-scale': blur({ scale: 1.06 }),
  'flip-x': { from: { opacity: 0, rotationX: -90, transformPerspective: 800, transformOrigin: '50% 0%' }, pace: 'slow' },
  'flip-y': { from: { opacity: 0, rotationY: 90, transformPerspective: 800 }, pace: 'slow' },
  'rotate': { from: context => ({ opacity: 0, rotation: start(context, -8), scale: 0.95 }) },
  'swing': { from: { opacity: 0, rotationX: -30, transformPerspective: 600, transformOrigin: '50% 0%' }, ease: 'back.out(2)', pace: 'slow' },
  'tilt': { from: context => ({ opacity: 0, y: 30, rotationX: 15, rotationY: start(context, -15), transformPerspective: 1000 }), pace: 'slow' },
  'skew': { from: { opacity: 0, y: 40, skewY: 6 }, pace: 'slow' },
  'drop': { from: { opacity: 0, y: -60 }, ease: 'bounce.out', pace: 'slow' },
  'bounce': { from: { opacity: 0, y: 40 }, ease: 'back.out(3)' },
  'elastic': { from: { opacity: 0, scale: 0.6 }, ease: 'elastic.out(1, 0.5)', pace: 'slow' },
  'rise': { from: { yPercent: 110 }, ease: 'expo.out', pace: 'slow' },
  'unfold': { from: { opacity: 0, scaleY: 0, transformOrigin: '50% 0%' } },
  'expand': { from: { height: 0, opacity: 0, overflow: 'hidden' }, to: { height: 'auto' } },
  'clip-up': clip('inset(100% 0% 0% 0%)'),
  'clip-down': clip('inset(0% 0% 100% 0%)'),
  'clip-left': clip('inset(0% 0% 0% 100%)'),
  'clip-right': clip('inset(0% 100% 0% 0%)'),
  'clip-start': clip(context => (context.rtl ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)')),
  'clip-end': clip(context => (context.rtl ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)')),
  'clip-circle': clip('circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'),
  'curtain': clip('inset(0% 50% 0% 50%)'),
} satisfies Record<string, MotionPreset>

export type PresetName = keyof typeof builtIn

const registry = new Map<string, MotionPreset>(Object.entries(builtIn))

export function defineMotionPreset(name: string, preset: MotionPreset): MotionPreset {
  registry.set(name, preset)
  return preset
}

export function motionPreset(name: string): MotionPreset {
  const preset = registry.get(name)
  if (!preset) {
    throw new Error(`Momo motion: no preset "${name}". Known: ${[...registry.keys()].join(', ')}. Add one with defineMotionPreset().`)
  }
  return preset
}

export function motionPresetNames(): string[] {
  return [...registry.keys()]
}
