import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildSkill } from '@momo-framework/ui/skills'

describe('the skill of the package', () => {
  it('builds with a note for every component and a page for every function it names', () => {
    const skill = buildSkill(join(import.meta.dirname, '..'), { log: () => {} })
    expect(skill).toMatchObject({ name: 'momo-motion', components: [], functions: ['defineMotionPreset', 'motionEnter', 'motionLeave', 'motionPreset', 'motionTransition', 'pageTransition', 'startSmoothScroll', 'stopSmoothScroll', 'useGsap', 'useMotion', 'useSmoothScroll'] })
  }, 60_000)
})
