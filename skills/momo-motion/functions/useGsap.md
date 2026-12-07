Runs a setup with GSAP once it is loaded, inside a GSAP context scoped to an element, and reverts every tween of it when the component unmounts.

- A component that unmounts before GSAP loads never runs the setup.

```ts
const card = ref<HTMLElement>()
useGsap(gsap => gsap.to('.dot', { y: -4, repeat: -1, yoyo: true }), card)
```
