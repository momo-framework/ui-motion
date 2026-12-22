import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { loadGsap, useEngine } from '../src/engine.ts'
import { gsapEngine } from '../src/gsap.ts'

Object.defineProperty(Element.prototype, 'animate', { configurable: true, writable: true, value: undefined })

beforeAll(async () => {
  useEngine(gsapEngine())
  await loadGsap()
  gsap.registerPlugin(ScrollTrigger)
  gsap.globalTimeline.timeScale(40)
})

afterEach(() => {
  document.body.innerHTML = ''
  document.body.removeAttribute('style')
  document.documentElement.removeAttribute('style')
})

afterAll(() => {
  ScrollTrigger.disable(false, true)
})
