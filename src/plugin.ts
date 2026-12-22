import type { App, Plugin } from 'vue'
import { Motion, MotionGroup } from './components.ts'
import { vMagnetic, vParallax, vReveal } from './directives.ts'
import { preloadGsap } from './engine.ts'
import type { MotionPreset } from './presets.ts'
import { provideMotionSettings } from './settings.ts'
import type { ReducedMotion } from './settings.ts'

export interface MomoMotionOptions {
  smooth?: (() => () => void) | false
  preload?: boolean
  reducedMotion?: ReducedMotion
  speed?: number
  presets?: Record<string, MotionPreset>
  components?: boolean
  directives?: boolean
}

export function installMotion(app: App, options: MomoMotionOptions = {}): void {
  const { speed = 1, reducedMotion = 'fade', smooth } = options
  if (!(speed > 0 && Number.isFinite(speed))) {
    throw new RangeError(`Momo motion: speed must be a positive number, got ${speed}.`)
  }
  if (smooth && typeof smooth !== 'function') {
    throw new TypeError('Momo motion: smooth takes smoothScroll() of @momo-framework/motion/smooth, and the app installs lenis.')
  }
  provideMotionSettings(app, { reducedMotion, speed, presets: { ...options.presets } })
  if (options.components !== false) {
    app.component('Motion', Motion)
    app.component('MotionGroup', MotionGroup)
  }
  if (options.directives !== false) {
    app.directive('reveal', vReveal)
    app.directive('parallax', vParallax)
    app.directive('magnetic', vMagnetic)
  }
  if (typeof window === 'undefined') {
    return
  }
  if (options.preload) {
    preloadGsap()
  }
  if (smooth) {
    app.onUnmount(smooth())
  }
}

export const MomoMotion: Plugin<[MomoMotionOptions?]> = { install: installMotion }
