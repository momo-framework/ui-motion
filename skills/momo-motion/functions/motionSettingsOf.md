Gives the speed, reduced motion and presets of the app a component instance belongs to, or the shared defaults. For a directive of your own, where `useMotionSettings()` has nothing to inject.

```ts
mounted: (element, binding) => motionEnter(element, 'fade', { settings: motionSettingsOf(binding.instance) })
```
