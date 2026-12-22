import { enter, leave } from './animate.ts'
import type { PlayOptions, PresetInput, Targets } from './animate.ts'
import { motionPresetNames } from './presets.ts'
import { useMotionSettings } from './settings.ts'
import { reduced } from './tokens.ts'

export function useMotion() {
  const settings = useMotionSettings()
  return {
    enter: (targets: Targets, preset: PresetInput, options?: PlayOptions) => enter(targets, preset, { settings, ...options }),
    leave: (targets: Targets, preset: PresetInput, options?: PlayOptions) => leave(targets, preset, { settings, ...options }),
    presets: [...new Set([...motionPresetNames(), ...Object.keys(settings.presets ?? {})])],
    reduced: () => reduced(settings),
  }
}
