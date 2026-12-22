import { onBeforeUnmount, onMounted } from 'vue'
import type { Ref } from 'vue'
import { loadGsap } from './engine.ts'
import type { gsap } from './engine.ts'

export function useGsap(setup?: (engine: typeof gsap) => void, scope?: Ref<Element | null | undefined>) {
  let context: gsap.Context | undefined
  let gone = false
  onMounted(() => {
    void loadGsap().then((engine) => {
      if (!gone) {
        context = engine.context(() => setup?.(engine), scope?.value ?? undefined)
      }
    }).catch((error: unknown) => console.warn('[Momo] motion: GSAP did not load, useGsap did not run.', error))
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
