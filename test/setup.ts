import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { loadGsap } from '../src/engine.ts'

beforeAll(async () => {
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
