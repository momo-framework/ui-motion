Gives the speed, reduced motion and presets the plugin was installed with in this app, or the shared defaults outside an app.

```ts
const settings = useMotionSettings()
motionEnter(element, 'fade-up', { settings })
```

- `Motion`, `MotionGroup`, the directives, `motionTransition()` and `useMotion()` take them on their own. Pass them only to a direct `motionEnter()` or `motionLeave()`.
