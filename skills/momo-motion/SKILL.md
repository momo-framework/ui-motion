---
name: momo-motion
description: Motion of Momo, package @momo-framework/motion (Motion, MotionGroup, v-reveal, v-parallax, v-magnetic, motionTransition, pageTransition, smooth scroll on Lenis). Use for any enter or leave animation, page transition, scroll reveal or smooth scroll in a Vue project with @momo-framework/motion or @momo-framework/ui, before writing CSS keyframes or calling GSAP directly.
---

# @momo-framework/motion

43 presets of motion for Vue, timed by the `--m-motion-*` tokens of the preset of Momo UI, so Material and Fluent move differently. The browser itself plays presets that move, fade, scale, turn, clip or resize; `pop`, `bounce`, `elastic`, `drop`, `flip-x`, `flip-y`, `swing`, `tilt`, `skew` and the directives `v-reveal`, `v-parallax`, `v-magnetic` need GSAP, an optional package of the app. It loads on first use, and that first play is a plain fade. An app without GSAP keeps the fade and gets one warning in the console.

## Rules

1. **Pick a preset by name**, do not write keyframes: `fade`, `fade-up`, `slide-start`, `scale`, `blur-up`, `pop` and the rest of `motionPresetNames()`. `start` and `end` follow the direction of the page, so RTL needs nothing.
2. **Durations come from tokens**, `pace` is `fast`, `normal` or `slow`. A number in seconds only when a design asks for it.
3. **Overlays of the kit animate themselves.** Do not wrap `MDialog`, `MMenu` or `MToast` in `Motion`; change their motion with the `motion.overlays` option of the kit.
4. **Something that appears and disappears is `Motion`**, a list is `MotionGroup`, a route is `pageTransition()` on `<Transition>` in `<RouterView>`.
5. **A reveal on scroll is `v-reveal`**: `children: true` for items one after another, `split: 'words'`, `'lines'` or `'chars'` for text. Do not build one from `IntersectionObserver`.
6. **Reduced motion is handled**: the system setting turns every preset into a short fade, `reducedMotion: 'none'` turns motion off. Do not check `prefers-reduced-motion` yourself.
7. **Smooth scroll is opt-in and a separate entry**: install `lenis`, then `smooth: smoothScroll()` from `@momo-framework/motion/smooth`. It stops while a dialog locks the page and inside menus and popovers. `useSmoothScroll().scrollTo(target)` of the same entry scrolls with it or natively.
8. **GSAP itself**: install `gsap`, pass `engine: gsapEngine()` once, then call [`useGsap(setup, scope)`](references/useGsap.md) of `@momo-framework/motion/gsap`. Never import `gsap` at the top of a component.

## Setup

```ts
import { MomoMotion } from '@momo-framework/motion'

app.use(MomoMotion, { speed: 1, reducedMotion: 'fade' })
```

GSAP, for the presets and directives that need it:

```ts
import { gsapEngine } from '@momo-framework/motion/gsap'

app.use(MomoMotion, { engine: gsapEngine() })
```

`preload: true` loads GSAP while the browser is idle, for a page where the first `pop` must not be a fade.

Smooth scroll:

```ts
import { smoothScroll } from '@momo-framework/motion/smooth'

app.use(MomoMotion, { smooth: smoothScroll({ lerp: 0.1 }) })
```

With `@momo-framework/ui` the kit installs it: pass the same options as `motion` of the kit.

## Examples

```vue
<Motion preset="fade-up">
  <MAlert v-if="saved" tone="positive" :title="t('saved')" />
</Motion>

<MotionGroup preset="fade-start" tag="ul">
  <li v-for="item in items" :key="item.id">{{ item.name }}</li>
</MotionGroup>

<h1 v-reveal="{ split: 'words' }">{{ t('hero.title') }}</h1>
```

## Functions

{{functions}}
