# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [0.4.1] - 2026-12-07

### Changed

- The logo in the READMEs is the mark of Momo again, `png/mark/momo-mark-480.png` from `momo-framework/design-assets`.

### Fixed

- The stories in Storybook take the colours of the preset again instead of `noir` and `neutral`. The sidebar, the toolbar and the docs pages of Storybook stay neutral.

## [0.4.0] - 2026-12-07

### Added

- The skill `momo-motion` for AI agents in `dist/skills/momo-motion`, installed by `momo-ui-skills` of the kit. The pages of the functions are in `skills/momo-motion/functions`, the build adds the signatures from the code.

### Changed

- Storybook opens on neutral greys and a black primary colour, shows the drawn logo of Momo, and the Language switch translates Storybook itself into Russian.
- Works with `@momo-framework/ui` 0.19.

## [0.3.0] - 2026-12-07

### Added

- Storybook with every component and its variants at https://momo-framework.github.io/ui-motion/, also shown in the Storybook of the kit. `pnpm test` runs each story in Chromium with an accessibility check.

### Changed

- GSAP is no longer in the first load of the page: it loads when the browser is idle after `installMotion`, or on the first animation. A page with one button of `@momo-framework/ui` gets 34 KB gzip of JS instead of 63 KB. An animation asked for before GSAP is there shows the element at once, and `v-reveal` keeps its element hidden until GSAP can play it.
- `useMotion().gsap` is a function that resolves with GSAP: `const gsap = await useMotion().gsap()`.

## [0.2.0] - 2026-12-02

### Changed

- ScrollTrigger, SplitText and Lenis load on demand with `import()`: the first time `v-reveal` or `v-parallax` mounts, or smooth scroll starts. An app that only plays enter and leave, like a dialog or a toast, ships GSAP core and CustomEase alone, about 27 KB gzip less than before.
- `startSmoothScroll()` returns a promise of the Lenis instance. Callers that ask together share one start, and `stopSmoothScroll()` while Lenis is loading cancels it.
- `useMotion()` gives `scroll()`, a promise of `{ ScrollTrigger, SplitText }`, in place of the `ScrollTrigger` and `SplitText` getters.

### Fixed

- Two directives on one element, such as `v-reveal` with `v-magnetic`, each clean up after themselves; the second no longer replaced the cleanup of the first.
- `v-reveal` hides its element at once even when an ancestor timeline is paused, so nothing shows before the reveal plays.

## [0.1.1] - 2026-11-18

### Fixed

- A tween killed by another one settles its promise: `motionEnter` and `motionLeave` resolve on interrupt too, so a dialog closed in the middle of its opening, a ripple pressed twice or a toast dismissed while it enters no longer leaves a promise that never ends.
- `stopSmoothScroll()` gives GSAP its lag smoothing back instead of leaving it off for the rest of the page.

### Changed

- `speed` must be a positive finite number; `0`, a negative number or `NaN` throws a `RangeError` at install instead of dividing every duration by zero.

## [0.1.0] - 2026-11-06

### Added

- 43 presets on GSAP: fades, slides, scales, zooms, blur, flips, swing, tilt, skew, drop, bounce, elastic, rise, unfold, expand, clip reveals and curtain. `start` and `end` presets follow the direction of the page. Durations and eases come from the `--m-motion-*` tokens of the Momo UI preset.
- `defineMotionPreset()` for own presets, `motionEnter()` and `motionLeave()` for any element or list.
- `Motion` and `MotionGroup` (stagger of the items that enter together), `motionTransition()` and `pageTransition()` for `<Transition>` and `<RouterView>`.
- `v-reveal` on ScrollTrigger with words, lines or letters from SplitText and staggered children, `v-parallax`, `v-magnetic`. ScrollTrigger and SplitText are registered only when a directive needs them.
- Smooth scroll on Lenis tied to the GSAP ticker and ScrollTrigger, paused while the page is locked, off inside overlays; `useSmoothScroll().scrollTo()` falls back to native scrolling.
- `useGsap()` reverts what a component animated when it unmounts, `useMotion()` gives the engine and presets.
- Reduced motion of the system turns presets into a short fade, or into nothing with `reducedMotion: 'none'`.
- Plugin `MomoMotion` with `smooth`, `speed`, `reducedMotion`, `presets`, `components` and `directives`.
