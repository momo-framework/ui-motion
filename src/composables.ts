import { onBeforeUnmount, onMounted } from 'vue'
import type { Ref } from 'vue'
import { enter, leave } from './animate.ts'
import { loadGsap, loadScroll, reduced } from './engine.ts'
import type { gsap } from './engine.ts'
import { motionPresetNames } from './presets.ts'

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
  return {
    gsap: loadGsap,
    scroll: loadScroll,
    enter,
    leave,
    presets: motionPresetNames(),
    reduced,
  }
}
