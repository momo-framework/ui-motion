import { afterEach, describe, expect, it, vi } from 'vitest'
import { easeOf, loadedGsap } from '../src/engine.ts'
import { settings } from '../src/settings.ts'
import { durationOf, reduced } from '../src/tokens.ts'

afterEach(() => {
  document.documentElement.removeAttribute('style')
  settings.speed = 1
  settings.reducedMotion = 'fade'
  vi.unstubAllGlobals()
})

describe('engine', () => {
  it('reads durations from the tokens of the kit in ms or s and falls back without them', () => {
    expect(durationOf('normal')).toBe(0.25)
    document.documentElement.style.setProperty('--m-motion-fast', '120ms')
    document.documentElement.style.setProperty('--m-motion-slow', '0.6s')
    expect(durationOf('fast')).toBe(0.12)
    expect(durationOf('slow')).toBe(0.6)
    settings.speed = 2
    expect(durationOf('slow')).toBe(0.3)
  })

  it('turns the cubic-bezier of a token into a GSAP ease once and keeps other eases as they are', () => {
    expect(easeOf('enter')).toBe('expo.out')
    expect(easeOf('back.out(2)')).toBe('back.out(2)')
    document.documentElement.style.setProperty('--m-motion-enter', 'cubic-bezier(0.2, 0, 0, 1)')
    expect(easeOf('enter')).toBe('momo-0.2,0,0,1')
    expect(easeOf('enter')).toBe('momo-0.2,0,0,1')
    expect(loadedGsap()?.parseEase('momo-0.2,0,0,1')(1)).toBe(1)
  })

  it('follows the reduced motion of the system unless told to ignore it', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(reduced()).toBe(true)
    settings.reducedMotion = 'full'
    expect(reduced()).toBe(false)
    settings.reducedMotion = 'fade'
    vi.stubGlobal('matchMedia', undefined)
    expect(reduced()).toBe(false)
  })
})
