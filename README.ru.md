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
  <b>Анимации Momo на GSAP.</b><br/>
  Пресеты, переходы страниц и списков, появление при скролле и плавный скролл для Vue.
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · 🇷🇺 Русский · <a href="README.hy.md">🇦🇲 Հայերեն</a>
</div>

---

## Возможности

- 43 пресета: `none`, `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-start`, `fade-end`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `slide-start`, `slide-end`, `scale`, `scale-up`, `scale-down`, `zoom-in`, `zoom-out`, `pop`, `blur`, `blur-up`, `blur-scale`, `flip-x`, `flip-y`, `rotate`, `swing`, `tilt`, `skew`, `drop`, `bounce`, `elastic`, `rise`, `unfold`, `expand`, `clip-up`, `clip-down`, `clip-left`, `clip-right`, `clip-start`, `clip-end`, `clip-circle`, `curtain`. Имя говорит, куда движется элемент, `start` и `end` следуют направлению страницы.
- Длительности и кривые берутся из токенов `--m-motion-*` пресета Momo UI, поэтому Material и Fluent двигаются по-разному. Без токенов пресеты берут свои значения.
- `Motion` и `MotionGroup` (элементы, вошедшие вместе, появляются по очереди), `motionTransition()` и `pageTransition()` для `<Transition>` и `<RouterView>`.
- `v-reveal` на ScrollTrigger со словами, строками или буквами из SplitText, `v-parallax`, `v-magnetic`. ScrollTrigger и SplitText загружаются, только когда их использует директива.
- Плавный скролл на Lenis вынесен в отдельный вход `@momo-framework/motion/smooth` для приложений, которые ставят `lenis`. Он встаёт на паузу, пока страница заблокирована, выключен внутри диалогов, меню и поповеров и следует за сменой системной настройки движения.
- Пресеты со сдвигом, затуханием, масштабом, поворотом, обрезкой и сменой размера браузер играет сам через Web Animations API, без GSAP. Пресеты `pop`, `bounce`, `elastic`, `drop`, `flip-x`, `flip-y`, `swing`, `tilt`, `skew` и директивы работают на GSAP: приложение ставит его само и передаёт `engine: gsapEngine()`. Он загружается при первом использовании, этот первый показ идёт обычным затуханием. `preload: true` загружает его, когда браузер свободен. Без GSAP эти пресеты становятся затуханием.
- Системное «уменьшить движение» превращает любой пресет в короткое затухание или в ничто с `reducedMotion: 'none'`.
- Пакет ничего не знает о UI-ките. `@momo-framework/ui` зависит от него и анимирует свои оверлеи этими пресетами.

## Установка

```bash
pnpm add @momo-framework/motion
```

## Использование

```ts
import { MomoMotion } from '@momo-framework/motion'

app.use(MomoMotion, { speed: 1, reducedMotion: 'fade' })
```

Для пружинных и объёмных пресетов и директив `v-reveal`, `v-parallax`, `v-magnetic` приложение ставит `gsap`:

```ts
import { gsapEngine } from '@momo-framework/motion/gsap'

app.use(MomoMotion, { engine: gsapEngine() })
```

Для плавного скролла приложение ставит `lenis`:

```ts
import { smoothScroll } from '@momo-framework/motion/smooth'

app.use(MomoMotion, { smooth: smoothScroll({ lerp: 0.1 }) })
```

В компоненте:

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

Свой пресет:

```ts
defineMotionPreset('spin-in', {
  from: ({ rtl }) => ({ opacity: 0, rotation: rtl ? 90 : -90 }),
  pace: 'slow',
  ease: 'back.out(2)',
})
```

`useGsap(setup, scope)` из `@momo-framework/motion/gsap` запускает GSAP в контексте компонента и откатывает его при размонтировании. В Nuxt плагин, переходы страниц и автоимпорты даёт `@momo-framework/nuxt` через `momoUI.motion`.

## Скилл для ИИ-агентов

Пакет поставляет скилл `momo-motion` в `dist/skills/momo-motion`. Установщик кита копирует его в `.claude/skills` вместе со скиллом кита:

```bash
pnpm exec momo-ui-skills
```

Страницы функций лежат в `skills/momo-motion/functions`, сборка добавляет сигнатуры из кода. Правила в [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md).

## Разработка

```bash
pnpm install
pnpm exec playwright install chromium
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run storybook
```

`pnpm run test` запускает тесты в happy-dom и каждую историю в Chromium с проверкой доступности и падает при покрытии ниже 100%.

## Статус

0.6, поддерживается. Публичный API: `MomoMotion` и `installMotion` с их опциями, `Motion`, `MotionGroup`, `motionTransition`, `pageTransition`, `motionEnter`, `motionLeave`, `defineMotionPreset`, `motionPreset`, `motionPresetNames`, `motionSettings`, `v-reveal`, `v-parallax`, `v-magnetic`, `setupMotion`, `useMotion`, `useMotionSettings`, `stopMotion`. Вход `@momo-framework/motion/gsap`: `gsapEngine`, `useGsap`, `loadGsap`, `loadScroll`, `loadSplit`. Вход `@momo-framework/motion/smooth`: `smoothScroll`, `useSmoothScroll`, `startSmoothScroll`, `stopSmoothScroll`.

## Storybook

Каждый компонент со всеми вариантами есть в [Storybook](https://momo-framework.github.io/ui-motion/). [Storybook кита](https://momo-framework.github.io/ui/) тоже показывает его в боковой панели.

## Лицензия

[AGPL-3.0-or-later](LICENSE). У GSAP и Lenis свои лицензии.

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
