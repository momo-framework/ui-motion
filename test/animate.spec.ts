import { gsap } from 'gsap'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineMotionPreset, motionEnter as enter, motionLeave as leave, motionPresetNames, motionPreset, motionSettings as settings } from '../src/index.ts'

const box = (dir = 'ltr') => {
  const element = document.createElement('div')
  element.style.direction = dir
  document.body.append(element)
  return element
}

afterEach(() => {
  settings.reducedMotion = 'fade'
  vi.unstubAllGlobals()
})

describe('presets', () => {
  it('ships more than forty presets that play in and out in both directions and leave no inline styles', async () => {
    expect(motionPresetNames().length).toBeGreaterThanOrEqual(43)
    for (const dir of ['ltr', 'rtl']) {
      for (const name of motionPresetNames()) {
        const element = box(dir)
        await enter(element, name)
        expect(element.style.opacity).toBe('')
        expect(element.style.transform).toBe('')
        await leave(element, name)
      }
    }
  })

  it('moves logical presets the other way in RTL', async () => {
    const ltr = box()
    const rtl = box('rtl')
    void enter(ltr, 'fade-start', { duration: 10 })
    void enter(rtl, 'fade-start', { duration: 10 })
    expect(gsap.getProperty(ltr, 'x')).toBe(24)
    expect(gsap.getProperty(rtl, 'x')).toBe(-24)
    gsap.killTweensOf([ltr, rtl])
  })

  it('takes custom presets and names the known ones when asked for a missing one', async () => {
    defineMotionPreset('spin', { from: { rotation: 180, opacity: 0 }, leave: { rotation: -180 }, pace: 'fast', ease: 'power1.out', leaveEase: 'power1.in' })
    expect(motionPreset('spin').pace).toBe('fast')
    await enter(box(), 'spin')
    await leave(box(), 'spin')
    expect(() => motionPreset('nope')).toThrow(/no preset "nope".*fade-up/)
  })
})

describe('enter and leave', () => {
  it('does nothing without targets and plays a list with a stagger and a delay', async () => {
    await expect(enter([], 'fade')).resolves.toBeUndefined()
    await expect(leave(document.querySelectorAll('.none'), 'fade')).resolves.toBeUndefined()
    const items = [box(), box()]
    await enter(items, { from: { opacity: 0, transformOrigin: '0% 0%' } }, { stagger: 0.01, delay: 0.01, duration: 0.05, ease: 'none' })
    expect(items[1]!.style.opacity).toBe('')
    await leave(items, 'fade', { duration: 0.05 })
    expect(items[0]!.style.opacity).toBe('0')
  })

  it('only fades or only switches with reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const element = box()
    await enter(element, 'zoom-in')
    expect(element.style.transform).toBe('')
    await leave(element, 'zoom-in')
    expect(element.style.opacity).toBe('0')
    settings.reducedMotion = 'none'
    const still = box()
    await enter(still, 'zoom-in')
    await leave(still, 'zoom-in')
    expect(still.style.opacity).toBe('')
  })
})
