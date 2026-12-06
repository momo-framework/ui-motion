import { gsap } from 'gsap'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { MomoMotion, motionEnter as enter, motionLeave as leave, motionSettings as settings, startSmoothScroll, stopSmoothScroll } from '../src/index.ts'

afterEach(() => {
  settings.reducedMotion = 'fade'
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const box = () => {
  const element = document.createElement('div')
  document.body.append(element)
  return element
}

describe('interrupted motion', () => {
  it('settles the promise of a tween that another tween kills', async () => {
    const element = box()
    const entering = enter(element, 'fade', { duration: 60 })
    const leaving = leave(element, 'fade', { duration: 60 })
    await expect(entering).resolves.toBeUndefined()
    gsap.killTweensOf(element)
    await expect(leaving).resolves.toBeUndefined()
  })

  it('settles the reduced fades too', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const element = box()
    const entering = enter(element, 'fade-up')
    gsap.killTweensOf(element)
    await expect(entering).resolves.toBeUndefined()
    const leaving = leave(element, 'fade-up')
    gsap.killTweensOf(element)
    await expect(leaving).resolves.toBeUndefined()
  })
})

describe('settings that make no sense', () => {
  it('refuses a speed that is not a positive number', () => {
    for (const speed of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => createApp({ render: () => null }).use(MomoMotion, { speed })).toThrow(RangeError)
    }
  })
})

describe('smooth scroll teardown', () => {
  it('gives GSAP its lag smoothing back', async () => {
    const lag = vi.spyOn(gsap.ticker, 'lagSmoothing')
    await startSmoothScroll()
    expect(lag).toHaveBeenLastCalledWith(0)
    stopSmoothScroll()
    expect(lag).toHaveBeenLastCalledWith(500, 33)
  })
})
