import { gsapEngine } from '../src/gsap.ts'
import type { MotionEngine } from '../src/gsap.ts'

export const trouble = { split: false, refused: 0 }

export function storyEngine(): MotionEngine {
  const real = gsapEngine()
  return {
    ...real,
    split: () => {
      if (!trouble.split) {
        return real.split()
      }
      trouble.refused += 1
      return Promise.reject(new Error('The chunk of SplitText did not load'))
    },
  }
}
