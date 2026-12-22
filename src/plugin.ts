import type { App, Plugin } from 'vue'
import { Motion, MotionGroup } from './components.ts'
import { vMagnetic, vParallax, vReveal } from './directives.ts'
import { setupMotion } from './setup.ts'
import type { MotionSetup } from './setup.ts'

export interface MomoMotionOptions extends MotionSetup {
  components?: boolean
  directives?: boolean
}

export function installMotion(app: App, options: MomoMotionOptions = {}): void {
  setupMotion(app, options)
  if (options.components !== false) {
    app.component('Motion', Motion)
    app.component('MotionGroup', MotionGroup)
  }
  if (options.directives !== false) {
    app.directive('reveal', vReveal)
    app.directive('parallax', vParallax)
    app.directive('magnetic', vMagnetic)
  }
}

export const MomoMotion: Plugin<[MomoMotionOptions?]> = { install: installMotion }
