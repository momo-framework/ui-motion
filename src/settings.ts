import { hasInjectionContext, inject } from 'vue'
import type { App, ComponentPublicInstance, InjectionKey } from 'vue'
import type { MotionPreset } from './presets.ts'

export type ReducedMotion = 'fade' | 'none' | 'full'

export interface MotionSettings {
  reducedMotion: ReducedMotion
  speed: number
  presets?: Record<string, MotionPreset>
}

export const settings: MotionSettings = { reducedMotion: 'fade', speed: 1 }

const MOTION: InjectionKey<MotionSettings> = Symbol('momo-motion')

export const provideMotionSettings = (app: App, own: MotionSettings) => app.provide(MOTION, own)

export const useMotionSettings = (): MotionSettings => (hasInjectionContext() ? inject(MOTION, settings) : settings)

export const motionSettingsOf = (instance: unknown): MotionSettings => ((instance as ComponentPublicInstance | null)?.$?.appContext.provides[MOTION as symbol] as MotionSettings | undefined) ?? settings
