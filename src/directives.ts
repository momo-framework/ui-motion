import type { Directive, DirectiveBinding } from 'vue'
import { enter, leave, contextOf, rememberInline, resolvePreset, restoreInline, stopMotion, varsOf } from './animate.ts'
import type { PresetInput } from './animate.ts'
import { loadGsap, loadScroll, loadSplit, loadedGsap } from './engine.ts'
import type { gsap, ScrollPlugins, SplitText } from './engine.ts'
import { motionSettingsOf } from './settings.ts'
import { reduced } from './tokens.ts'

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

const nothing = () => undefined

function whenLoaded<T>(kept: Cleanups, element: Element, load: () => Promise<T>, start: (loaded: T) => Cleanup, restore: Cleanup = nothing): void {
  let gone = false
  kept.remember(element, () => {
    gone = true
    restore()
  })
  load().then((loaded) => {
    if (!gone) {
      kept.remember(element, start(loaded))
    }
  }).catch((error: unknown) => {
    restore()
    console.warn('[Momo] motion: GSAP did not load, the element stays without its animation.', error)
  })
}

const settingsIn = (binding: DirectiveBinding<unknown, string, string>) => motionSettingsOf(binding.instance)

function childrenOf(element: HTMLElement, options: RevealOptions): Element[] {
  if (options.children) {
    return [...(typeof options.children === 'string' ? element.querySelectorAll(options.children) : element.children)]
  }
  return [element]
}

type RevealTools = ScrollPlugins & { SplitText?: typeof SplitText }

const loadReveal = (split: boolean) => async (): Promise<RevealTools> => {
  const [plugins, SplitText] = await Promise.all([loadScroll(), split ? loadSplit() : undefined])
  return { ...plugins, SplitText }
}

export const vReveal: Directive<HTMLElement, PresetInput | RevealOptions | undefined> = {
  mounted(element, binding) {
    const value = binding.value
    const options: RevealOptions = typeof value === 'string' || (value && 'from' in value) ? { preset: value } : value ?? {}
    const settings = settingsIn(binding)
    if (reduced(settings)) {
      return
    }
    const preset = resolvePreset(options.preset ?? (options.split ? 'rise' : 'fade-up'), settings)
    const kind = options.split
    const plain = kind ? [] : childrenOf(element, options)
    const early = loadedGsap()
    const veiled = !kind && !early
    const before = element.style.visibility
    const unveil = () => {
      if (veiled) {
        element.style.visibility = before
      }
    }
    const hide = (engine: typeof gsap, targets: Element[]) => {
      const hidden = varsOf(preset.from, contextOf(element))
      rememberInline(targets, Object.keys(hidden))
      engine.set(targets, { ...hidden, immediateRender: true })
    }
    if (early && !kind) {
      hide(early, plain)
    }
    if (veiled) {
      element.style.visibility = 'hidden'
    }
    const show = (tools: RevealTools) => {
      const { ScrollTrigger } = tools
      const split = kind ? tools.SplitText?.create(element, { type: kind, mask: kind }) : undefined
      const targets = split && kind ? split[kind] : plain
      if (split || veiled) {
        hide(tools.gsap, targets)
      }
      unveil()
      const stagger = options.stagger ?? (targets.length > 1 ? 0.06 : undefined)
      const once = options.once ?? true
      const trigger = ScrollTrigger.create({
        trigger: element,
        start: options.start ?? 'top 85%',
        once,
        onEnter: () => {
          restoreInline(targets)
          void enter(targets, preset, { stagger, delay: options.delay, duration: options.duration, settings })
        },
        onLeaveBack: once ? undefined : () => void leave(targets, preset, { stagger, settings }),
      })
      return () => {
        trigger.kill()
        stopMotion(targets)
        restoreInline(targets)
        split?.revert()
      }
    }
    whenLoaded(revealed, element, loadReveal(kind !== undefined), show, unveil)
  },
  beforeUnmount: revealed.forget,
}

export const vParallax: Directive<HTMLElement, number | ParallaxOptions | undefined> = {
  mounted(element, binding) {
    if (reduced(settingsIn(binding))) {
      return
    }
    const { speed = 0.2, axis = 'y' } = typeof binding.value === 'number' ? { speed: binding.value } : binding.value ?? {}
    whenLoaded(parallaxed, element, loadScroll, ({ gsap }) => {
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
    if (reduced(settingsIn(binding))) {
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
      let back: gsap.core.Tween | undefined
      const away = () => void (back = gsap.to(element, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' }))
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', away)
      return () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', away)
        x.tween.kill()
        y.tween.kill()
        back?.kill()
      }
    })
  },
  beforeUnmount: magnetic.forget,
}
