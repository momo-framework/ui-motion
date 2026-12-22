import { expect, it, vi } from 'vitest'
import { loadedGsap, useEngine } from '../../src/engine.ts'
import { gsapEngine } from '../../src/gsap.ts'
import { motionEnter, motionLeave, stopMotion } from '../../src/index.ts'

it('plays the plain curve while an ease of GSAP loads, then the ease itself', async () => {
  useEngine(gsapEngine())
  const element = document.body.appendChild(document.createElement('p'))
  void motionLeave(element, 'fade', { ease: 'elastic.in' })
  expect(element.getAnimations()[0]!.effect!.getTiming().easing).toBe('cubic-bezier(0.32, 0, 0.67, 0)')
  void motionEnter(element, 'fade', { ease: 'elastic.out' })
  expect(element.getAnimations()[0]!.effect!.getTiming().easing).toBe('cubic-bezier(0.16, 1, 0.3, 1)')
  stopMotion(element)
  await vi.waitFor(() => expect(loadedGsap()).toBeDefined())
  void motionEnter(element, 'fade', { ease: 'elastic.out' })
  expect(element.getAnimations()).toHaveLength(0)
  stopMotion(element)
})
