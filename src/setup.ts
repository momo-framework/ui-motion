import type { App } from 'vue'
import { preloadGsap, useEngine } from './engine.ts'
import type { MotionPreset } from './presets.ts'
import { provideMotionSettings } from './settings.ts'
import type { ReducedMotion } from './settings.ts'
import type { MotionEngine } from './source.ts'

export interface MotionSetup {
  engine?: MotionEngine
  smooth?: (() => () => void) | false
  preload?: boolean
  reducedMotion?: ReducedMotion
  speed?: number
  presets?: Record<string, MotionPreset>
}

export function setupMotion(app: App, options: MotionSetup = {}): void {
  const { speed = 1, reducedMotion = 'fade', smooth } = options
  if (!(speed > 0 && Number.isFinite(speed))) {
    throw new RangeError(`Momo motion: speed must be a positive number, got ${speed}.`)
  }
  if (smooth && typeof smooth !== 'function') {
    throw new TypeError('Momo motion: smooth takes smoothScroll() of @momo-framework/motion/smooth, and the app installs lenis.')
  }
  provideMotionSettings(app, { reducedMotion, speed, presets: { ...options.presets } })
  if (options.engine) {
    useEngine(options.engine)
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
