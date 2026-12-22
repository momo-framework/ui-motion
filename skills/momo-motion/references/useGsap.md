# useGsap

`useGsap(setup, scope)` of `@momo-framework/motion/gsap` runs `setup` with GSAP once it is loaded, inside a GSAP context limited to `scope`, and reverts its tweens when the component unmounts.

- A component that unmounts before GSAP loads never runs the setup.
- Without `gsapEngine()` in the plugin GSAP does not load, the setup does not run, and the console says why.
- `run(work)` of the result adds a later tween to the same context, so it is reverted too.

```ts
import { useGsap } from '@momo-framework/motion/gsap'

const card = ref<HTMLElement>()
const { run } = useGsap(gsap => gsap.to('.dot', { y: -4, repeat: -1, yoyo: true }), card)
```
