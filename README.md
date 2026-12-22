<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/mark/momo-mark-480.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/motion
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-motion/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-motion/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/GSAP-3.15-0AE448?style=flat-square" alt="GSAP 3.15"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Motion of Momo.</b><br/>
  Presets, transitions of pages and lists, scroll reveals and smooth scroll for Vue.
</div>

<div align="center">
  🇬🇧 English · <a href="README.ru.md">🇷🇺 Русский</a> · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Features

- 43 presets: `none`, `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-start`, `fade-end`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `slide-start`, `slide-end`, `scale`, `scale-up`, `scale-down`, `zoom-in`, `zoom-out`, `pop`, `blur`, `blur-up`, `blur-scale`, `flip-x`, `flip-y`, `rotate`, `swing`, `tilt`, `skew`, `drop`, `bounce`, `elastic`, `rise`, `unfold`, `expand`, `clip-up`, `clip-down`, `clip-left`, `clip-right`, `clip-start`, `clip-end`, `clip-circle`, `curtain`. The name says where the element moves, `start` and `end` follow the direction of the page.
- Durations and eases come from the `--m-motion-*` tokens of the Momo UI preset, so Material and Fluent move differently. Without the tokens the presets fall back to their own values.
- `Motion` and `MotionGroup` (items that enter together go one after another), `motionTransition()` and `pageTransition()` for `<Transition>` and `<RouterView>`.
- `v-reveal` on ScrollTrigger with words, lines or letters from SplitText, `v-parallax`, `v-magnetic`. ScrollTrigger and SplitText load only when a directive uses them.
- Smooth scroll on Lenis is a separate entry, `@momo-framework/motion/smooth`, for an app that installs `lenis`. It is paused while the page is locked, off inside dialogs, menus and popovers, and follows a change of reduced motion.
- Presets that fade, move, scale, turn, clip or resize are played by the browser through the Web Animations API, without GSAP. The presets `pop`, `bounce`, `elastic`, `drop`, `flip-x`, `flip-y`, `swing`, `tilt`, `skew` and the directives play on GSAP, which the app installs and passes as `engine: gsapEngine()`. It loads on first use, and that first play is a plain fade. `preload: true` loads it while the browser is idle. Without GSAP these presets are a fade.
- Reduced motion of the system turns every preset into a short fade, or into nothing with `reducedMotion: 'none'`.
- The package knows nothing about a UI kit. `@momo-framework/ui` depends on it and animates its overlays with these presets.

## Installation

```bash
pnpm add @momo-framework/motion
```

## Usage

```ts
import { MomoMotion } from '@momo-framework/motion'

app.use(MomoMotion, { speed: 1, reducedMotion: 'fade' })
```

Spring and 3D presets and the directives `v-reveal`, `v-parallax`, `v-magnetic` need `gsap` in the app:

```ts
import { gsapEngine } from '@momo-framework/motion/gsap'

app.use(MomoMotion, { engine: gsapEngine() })
```

Smooth scroll needs `lenis` in the app:

```ts
import { smoothScroll } from '@momo-framework/motion/smooth'

app.use(MomoMotion, { smooth: smoothScroll({ lerp: 0.1 }) })
```

In a component:

```vue
<script setup lang="ts">
import { pageTransition } from '@momo-framework/motion'
import { useSmoothScroll } from '@momo-framework/motion/smooth'

const { scrollTo } = useSmoothScroll()
</script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition v-bind="pageTransition('fade-up')">
      <component :is="Component" />
    </Transition>
  </RouterView>

  <h1 v-reveal="{ split: 'words' }">Moving words</h1>
  <ul v-reveal="{ children: true, preset: 'fade-start' }"><li>One</li><li>Two</li></ul>
  <img v-parallax="0.3" src="/hero.jpg" alt="">
  <button v-magnetic @click="scrollTo('#pricing')">Pricing</button>

  <Motion preset="blur-up" mode="out-in">
    <component :is="step" />
  </Motion>
  <MotionGroup tag="ul" preset="fade-up" :stagger="0.05">
    <li v-for="item in items" :key="item.id">{{ item.name }}</li>
  </MotionGroup>
</template>
```

An own preset:

```ts
defineMotionPreset('spin-in', {
  from: ({ rtl }) => ({ opacity: 0, rotation: rtl ? 90 : -90 }),
  pace: 'slow',
  ease: 'back.out(2)',
})
```

`useGsap(setup, scope)` of `@momo-framework/motion/gsap` runs GSAP inside a context of the component and reverts it on unmount. In Nuxt the plugin, page transitions and auto-imports come from `@momo-framework/nuxt` with `momoUI.motion`.

## Skill for AI agents

The package ships the skill `momo-motion` in `dist/skills/momo-motion`. The installer of the kit copies it into `.claude/skills` with the skill of the kit:

```bash
pnpm exec momo-ui-skills
```

The pages of the functions are in `skills/momo-motion/functions`, the build adds the signatures from the code. The rules are in [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Development

```bash
pnpm install
pnpm exec playwright install chromium
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run storybook
```

`pnpm run test` runs unit tests in happy-dom and every story in Chromium with an accessibility check, and fails below 100% coverage.

## Status

0.6, maintained. Public API: `MomoMotion` and `installMotion` with their options, `Motion`, `MotionGroup`, `motionTransition`, `pageTransition`, `motionEnter`, `motionLeave`, `defineMotionPreset`, `motionPreset`, `motionPresetNames`, `motionSettings`, `v-reveal`, `v-parallax`, `v-magnetic`, `setupMotion`, `useMotion`, `useMotionSettings`, `stopMotion`. Entry `@momo-framework/motion/gsap`: `gsapEngine`, `useGsap`, `loadGsap`, `loadScroll`, `loadSplit`. Entry `@momo-framework/motion/smooth`: `smoothScroll`, `useSmoothScroll`, `startSmoothScroll`, `stopSmoothScroll`.

## Storybook

Every component with its variants is in the [Storybook](https://momo-framework.github.io/ui-motion/). The [Storybook of the kit](https://momo-framework.github.io/ui/) shows it in the sidebar too.

## License

[AGPL-3.0-or-later](LICENSE). GSAP and Lenis keep their own licenses.

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
