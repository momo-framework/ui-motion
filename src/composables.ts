import { onBeforeUnmount, onMounted } from 'vue'
import type { Ref } from 'vue'
import { enter, leave } from './animate.ts'
import { loadGsap, loadScroll, loadSplit, reduced } from './engine.ts'
import type { gsap } from './engine.ts'
import { motionPresetNames } from './presets.ts'
import { useMotionSettings } from './settings.ts'
import type { PlayOptions, PresetInput, Targets } from './animate.ts'

export function useGsap(setup?: (engine: typeof gsap) => void, scope?: Ref<Element | null | undefined>) {
  let context: gsap.Context | undefined
  let gone = false
  onMounted(() => {
    void loadGsap().then((engine) => {
      if (!gone) {
        context = engine.context(() => setup?.(engine), scope?.value ?? undefined)
      }
    })
  })
  onBeforeUnmount(() => {
    gone = true
    context?.revert()
  })
  return {
    run: <T>(work: () => T): T | undefined => {
      let result: T | undefined
      if (context) {
        context.add(() => (result = work()))
      }
      else {
        result = work()
      }
      return result
    },
  }
}

export function useMotion() {
  const settings = useMotionSettings()
  return {
    gsap: loadGsap,
    scroll: loadScroll,
    split: loadSplit,
    enter: (targets: Targets, preset: PresetInput, options?: PlayOptions) => enter(targets, preset, { settings, ...options }),
    leave: (targets: Targets, preset: PresetInput, options?: PlayOptions) => leave(targets, preset, { settings, ...options }),
    presets: [...new Set([...motionPresetNames(), ...Object.keys(settings.presets ?? {})])],
    reduced: () => reduced(settings),
  }
}
