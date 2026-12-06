import { onBeforeUnmount, onMounted } from 'vue'
import type { Ref } from 'vue'
import { enter, leave } from './animate.ts'
import { loadScroll, reduced, registerGsap } from './engine.ts'
import type { gsap } from './engine.ts'
import { motionPresetNames } from './presets.ts'

export function useGsap(setup?: (engine: typeof gsap) => void, scope?: Ref<Element | null | undefined>) {
  let context: gsap.Context | undefined
  onMounted(() => {
    const engine = registerGsap()
    context = engine.context(() => setup?.(engine), scope?.value ?? undefined)
  })
  onBeforeUnmount(() => context?.revert())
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
    gsap: registerGsap(),
    scroll: loadScroll,
    enter,
    leave,
    presets: motionPresetNames(),
    reduced,
  }
}
