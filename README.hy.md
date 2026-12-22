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
  <b>Momo-ի անիմացիաները GSAP-ով։</b><br/>
  Պրեսեթներ, էջերի և ցուցակների անցումներ, հայտնվում սքրոլի ժամանակ և սահուն սքրոլ Vue-ի համար։
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

## Հնարավորություններ

- 43 պրեսեթ՝ `none`, `fade`, `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-start`, `fade-end`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `slide-start`, `slide-end`, `scale`, `scale-up`, `scale-down`, `zoom-in`, `zoom-out`, `pop`, `blur`, `blur-up`, `blur-scale`, `flip-x`, `flip-y`, `rotate`, `swing`, `tilt`, `skew`, `drop`, `bounce`, `elastic`, `rise`, `unfold`, `expand`, `clip-up`, `clip-down`, `clip-left`, `clip-right`, `clip-start`, `clip-end`, `clip-circle`, `curtain`։ Անունը ցույց է տալիս, թե ուր է շարժվում տարրը, `start`-ը և `end`-ը հետևում են էջի ուղղությանը։
- Տևողություններն ու կորերը վերցվում են Momo UI պրեսեթի `--m-motion-*` տոկեններից, ուստի Material-ը և Fluent-ը շարժվում են տարբեր կերպ։ Առանց տոկենների պրեսեթներն օգտագործում են իրենց արժեքները։
- `Motion` և `MotionGroup` (միասին մտնող տարրերը հայտնվում են հերթով), `motionTransition()` և `pageTransition()` `<Transition>`-ի և `<RouterView>`-ի համար։
- `v-reveal` ScrollTrigger-ով՝ SplitText-ի բառերով, տողերով կամ տառերով, `v-parallax`, `v-magnetic`։ ScrollTrigger-ը և SplitText-ը բեռնվում են միայն երբ դիրեկտիվը դրանք օգտագործում է։
- Lenis-ով սահուն սքրոլը առանձին մուտք է՝ `@momo-framework/motion/smooth`, այն հավելվածների համար, որոնք տեղադրում են `lenis`-ը։ Այն կանգնում է, երբ էջը կողպված է, անջատված է դիալոգների, մենյուների և պոպովերների ներսում և հետևում է շարժման համակարգային կարգավորմանը։
- Տեղաշարժի, մարման, մասշտաբի, պտույտի, կտրման և չափի պրեսեթները բրաուզերն ինքն է նվագարկում Web Animations API-ով, առանց GSAP-ի։ `pop`, `bounce`, `elastic`, `drop`, `flip-x`, `flip-y`, `swing`, `tilt`, `skew` պրեսեթները և դիրեկտիվներն աշխատում են GSAP-ով, որը հավելվածն ինքն է տեղադրում և փոխանցում `engine: gsapEngine()`-ով։ Այն բեռնվում է առաջին օգտագործման ժամանակ, և այդ առաջին ցուցադրումը սովորական մարում է։ `preload: true`-ն բեռնում է այն, երբ բրաուզերն ազատ է։ Առանց GSAP-ի այս պրեսեթները մարում են։
- Համակարգի «նվազեցնել շարժումը» կարգավորումը ցանկացած պրեսեթ դարձնում է կարճ մարում կամ ոչինչ՝ `reducedMotion: 'none'`-ով։
- Փաթեթը ոչինչ չգիտի UI կիտի մասին։ `@momo-framework/ui`-ն կախված է դրանից և այս պրեսեթներով անիմացիա է տալիս իր օվերլեյներին։

## Տեղադրում

```bash
pnpm add @momo-framework/motion
```

## Օգտագործում

```ts
import { MomoMotion } from '@momo-framework/motion'

app.use(MomoMotion, { speed: 1, reducedMotion: 'fade' })
```

Զսպանակային և ծավալային պրեսեթների և `v-reveal`, `v-parallax`, `v-magnetic` դիրեկտիվների համար հավելվածը տեղադրում է `gsap`-ը․

```ts
import { gsapEngine } from '@momo-framework/motion/gsap'

app.use(MomoMotion, { engine: gsapEngine() })
```

Սահուն սքրոլի համար հավելվածը տեղադրում է `lenis`-ը․

```ts
import { smoothScroll } from '@momo-framework/motion/smooth'

app.use(MomoMotion, { smooth: smoothScroll({ lerp: 0.1 }) })
```

Կոմպոնենտում՝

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

Սեփական պրեսեթ՝

```ts
defineMotionPreset('spin-in', {
  from: ({ rtl }) => ({ opacity: 0, rotation: rtl ? 90 : -90 }),
  pace: 'slow',
  ease: 'back.out(2)',
})
```

`@momo-framework/motion/gsap`-ի `useGsap(setup, scope)`-ը GSAP-ը աշխատեցնում է կոմպոնենտի կոնտեքստում և հետ է բերում ապամոնտաժման ժամանակ։ Nuxt-ում պլագինը, էջերի անցումները և ավտոիմպորտները տալիս է `@momo-framework/nuxt`-ը `momoUI.motion`-ով։

## Սքիլ ԱԲ գործակալների համար

Փաթեթում կա `momo-motion` սքիլը `dist/skills/momo-motion`-ում։ Կիտի տեղադրիչը այն պատճենում է `.claude/skills` կիտի սքիլի հետ միասին՝

```bash
pnpm exec momo-ui-skills
```

Ֆունկցիաների էջերը `skills/momo-motion/functions`-ում են, build-ը կոդից ավելացնում է ստորագրությունները։ Կանոնները [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md)-ում են։

## Մշակում

```bash
pnpm install
pnpm exec playwright install chromium
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run build
pnpm run storybook
```

`pnpm run test`-ը աշխատեցնում է թեստերը happy-dom-ում և յուրաքանչյուր պատմություն Chromium-ում՝ մատչելիության ստուգմամբ, և ձախողվում է 100%-ից ցածր ծածկույթի դեպքում։

## Կարգավիճակ

0.6, աջակցվում է։ Հանրային API՝ `MomoMotion` և `installMotion` իրենց ընտրանքներով, `Motion`, `MotionGroup`, `motionTransition`, `pageTransition`, `motionEnter`, `motionLeave`, `defineMotionPreset`, `motionPreset`, `motionPresetNames`, `motionSettings`, `v-reveal`, `v-parallax`, `v-magnetic`, `setupMotion`, `useMotion`, `useMotionSettings`, `stopMotion`։ Մուտք `@momo-framework/motion/smooth`՝ `smoothScroll`, `useSmoothScroll`, `startSmoothScroll`, `stopSmoothScroll`։

## Storybook

Յուրաքանչյուր կոմպոնենտ իր բոլոր տարբերակներով [Storybook](https://momo-framework.github.io/ui-motion/)-ում է։ [Կիտի Storybook](https://momo-framework.github.io/ui/)-ը նույնպես ցույց է տալիս այն կողային վահանակում։

## Լիցենզիա

[AGPL-3.0-or-later](LICENSE)։ GSAP-ը և Lenis-ը ունեն իրենց լիցենզիաները։

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
