export interface MotionEngine {
  core: () => Promise<unknown>
  scroll: () => Promise<unknown>
  split: () => Promise<unknown>
}
