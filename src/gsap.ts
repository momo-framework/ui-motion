import type { MotionEngine } from './source.ts'

export { loadGsap, loadScroll, loadSplit } from './engine.ts'
export type { ScrollPlugins } from './engine.ts'
export type { MotionEngine } from './source.ts'
export { useGsap } from './use-gsap.ts'

export const gsapEngine = (): MotionEngine => ({
  core: () => Promise.all([import('gsap'), import('gsap/CustomEase')]),
  scroll: () => import('gsap/ScrollTrigger'),
  split: () => import('gsap/SplitText'),
})
