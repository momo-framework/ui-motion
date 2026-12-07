import type { App, Plugin } from 'vue'
import { Motion, MotionGroup } from './components.ts'
import { vMagnetic, vParallax, vReveal } from './directives.ts'
import { preloadGsap, settings } from './engine.ts'
import type { ReducedMotion } from './engine.ts'
import { defineMotionPreset } from './presets.ts'
import type { MotionPreset } from './presets.ts'
import { startSmoothScroll } from './smooth.ts'
import type { SmoothOptions } from './smooth.ts'

export interface MomoMotionOptions {
  smooth?: boolean | SmoothOptions
  reducedMotion?: ReducedMotion
  speed?: number
  presets?: Record<string, MotionPreset>
  components?: boolean
  directives?: boolean
}

export function installMotion(app: App, options: MomoMotionOptions = {}): void {
  settings.reducedMotion = options.reducedMotion ?? 'fade'
  const speed = options.speed ?? 1
  if (!(speed > 0 && Number.isFinite(speed))) {
    throw new RangeError(`Momo motion: speed must be a positive number, got ${speed}.`)
  }
  settings.speed = speed
  for (const [name, preset] of Object.entries(options.presets ?? {})) {
    defineMotionPreset(name, preset)
  }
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
  preloadGsap()
  if (options.smooth) {
    void startSmoothScroll(options.smooth === true ? {} : options.smooth)
  }
}

export const MomoMotion: Plugin<[MomoMotionOptions?]> = { install: installMotion }
