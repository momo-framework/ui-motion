import type { Directive } from 'vue'
import { enter, leave, contextOf, resolvePreset, varsOf } from './animate.ts'
import type { PresetInput } from './animate.ts'
import { loadGsap, loadScroll, loadedGsap, reduced } from './engine.ts'
import type { ScrollPlugins } from './engine.ts'

export interface RevealOptions {
  preset?: PresetInput
  split?: 'chars' | 'words' | 'lines'
  children?: boolean | string
  stagger?: number
  delay?: number
  duration?: number
  start?: string
  once?: boolean
}

export interface ParallaxOptions {
  speed?: number
  axis?: 'x' | 'y'
}

type Cleanup = () => void

interface Cleanups {
  remember: (element: Element, cleanup: Cleanup) => void
  forget: (element: Element) => void
}

function cleanups(): Cleanups {
  const kept = new WeakMap<Element, Cleanup>()
  return {
    remember: (element, cleanup) => void kept.set(element, cleanup),
    forget: (element) => {
      kept.get(element)?.()
      kept.delete(element)
    },
  }
}

const revealed = cleanups()
const parallaxed = cleanups()
const magnetic = cleanups()

function whenLoaded<T>(kept: Cleanups, element: Element, load: () => Promise<T>, start: (loaded: T) => Cleanup): void {
  let gone = false
  kept.remember(element, () => {
    gone = true
  })
  void load().then((loaded) => {
    if (!gone) {
      kept.remember(element, start(loaded))
    }
  })
}

function onScroll(kept: Cleanups, element: HTMLElement, start: (plugins: ScrollPlugins) => Cleanup): void {
  whenLoaded(kept, element, loadScroll, start)
}

function childrenOf(element: HTMLElement, options: RevealOptions): Element[] {
  if (options.children) {
    return [...(typeof options.children === 'string' ? element.querySelectorAll(options.children) : element.children)]
  }
  return [element]
}

export const vReveal: Directive<HTMLElement, PresetInput | RevealOptions | undefined> = {
  mounted(element, binding) {
    const value = binding.value
    const options: RevealOptions = typeof value === 'string' || (value && 'from' in value) ? { preset: value } : value ?? {}
    if (reduced()) {
      return
    }
    const preset = resolvePreset(options.preset ?? (options.split ? 'rise' : 'fade-up'))
    const kind = options.split
    const plain = kind ? [] : childrenOf(element, options)
    const early = loadedGsap()
    const veiled = !kind && !early
    if (early && !kind) {
      early.set(plain, { ...varsOf(preset.from, contextOf(element)), immediateRender: true })
    }
    if (veiled) {
      element.style.visibility = 'hidden'
    }
    onScroll(revealed, element, ({ gsap, ScrollTrigger, SplitText }) => {
      const split = kind ? SplitText.create(element, { type: kind, mask: kind }) : undefined
      const targets = split && kind ? split[kind] : plain
      if (split || veiled) {
        gsap.set(targets, { ...varsOf(preset.from, contextOf(element)), immediateRender: true })
      }
      if (veiled) {
        element.style.removeProperty('visibility')
      }
      const stagger = options.stagger ?? (targets.length > 1 ? 0.06 : undefined)
      const once = options.once ?? true
      const trigger = ScrollTrigger.create({
        trigger: element,
        start: options.start ?? 'top 85%',
        once,
        onEnter: () => void enter(targets, preset, { stagger, delay: options.delay, duration: options.duration }),
        onLeaveBack: once ? undefined : () => void leave(targets, preset, { stagger }),
      })
      return () => {
        trigger.kill()
        gsap.killTweensOf(targets)
        split?.revert()
      }
    })
  },
  beforeUnmount: revealed.forget,
}

export const vParallax: Directive<HTMLElement, number | ParallaxOptions | undefined> = {
  mounted(element, binding) {
    if (reduced()) {
      return
    }
    const { speed = 0.2, axis = 'y' } = typeof binding.value === 'number' ? { speed: binding.value } : binding.value ?? {}
    onScroll(parallaxed, element, ({ gsap }) => {
      const tween = gsap.fromTo(element, { [axis]: -speed * 100 }, {
        [axis]: speed * 100,
        ease: 'none',
        scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: true },
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
      }
    })
  },
  beforeUnmount: parallaxed.forget,
}

export const vMagnetic: Directive<HTMLElement, number | undefined> = {
  mounted(element, binding) {
    if (reduced()) {
      return
    }
    const strength = binding.value ?? 0.3
    whenLoaded(magnetic, element, loadGsap, (gsap) => {
      const x = gsap.quickTo(element, 'x', { duration: 0.4, ease: 'power3.out' })
      const y = gsap.quickTo(element, 'y', { duration: 0.4, ease: 'power3.out' })
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') {
          return
        }
        const box = element.getBoundingClientRect()
        x((event.clientX - box.left - box.width / 2) * strength)
        y((event.clientY - box.top - box.height / 2) * strength)
      }
      const away = () => void gsap.to(element, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', away)
      return () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', away)
        gsap.killTweensOf(element)
      }
    })
  },
  beforeUnmount: magnetic.forget,
}
