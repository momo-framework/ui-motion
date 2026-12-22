import { enter, leave } from './animate.ts'
import type { PlayOptions, PresetInput } from './animate.ts'
import { useMotionSettings } from './settings.ts'

export interface TransitionOptions extends PlayOptions {
  leave?: PresetInput
  mode?: 'out-in' | 'in-out' | 'default'
  appear?: boolean
}

export interface MotionTransitionProps {
  css: false
  mode?: 'out-in' | 'in-out' | 'default'
  appear?: boolean
  onEnter: (element: Element, done: () => void) => void
  onLeave: (element: Element, done: () => void) => void
}

export function motionTransition(preset: PresetInput, options: TransitionOptions = {}): MotionTransitionProps {
  const { leave: away = preset, mode, appear, settings = useMotionSettings(), ...timing } = options
  const motion = { ...timing, settings }
  return {
    css: false,
    mode,
    appear,
    onEnter: (element, done) => void enter(element, preset, motion).then(done),
    onLeave: (element, done) => void leave(element, away, motion).then(done),
  }
}

export function pageTransition(preset: PresetInput = 'fade', options: TransitionOptions = {}): MotionTransitionProps {
  return motionTransition(preset, { mode: 'out-in', ...options })
}
