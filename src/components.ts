import { defineComponent, h, Transition, TransitionGroup } from 'vue'
import type { PropType } from 'vue'
import { enter, leave } from './animate.ts'
import type { PresetInput } from './animate.ts'
import { useMotionSettings } from './settings.ts'
import { motionTransition } from './transition.ts'

const shared = {
  preset: { type: [String, Object] as PropType<PresetInput>, default: 'fade' },
  leave: { type: [String, Object] as PropType<PresetInput>, default: undefined },
  duration: { type: Number, default: undefined },
  delay: { type: Number, default: undefined },
  ease: { type: String, default: undefined },
  appear: { type: Boolean, default: false },
}

export const Motion = defineComponent({
  name: 'Motion',
  props: {
    ...shared,
    mode: { type: String as PropType<'out-in' | 'in-out' | 'default'>, default: undefined },
  },
  setup(props, { slots }) {
    return () => h(Transition, motionTransition(props.preset, {
      leave: props.leave,
      duration: props.duration,
      delay: props.delay,
      ease: props.ease,
      mode: props.mode,
      appear: props.appear,
    }), slots)
  },
})

export const MotionGroup = defineComponent({
  name: 'MotionGroup',
  props: {
    ...shared,
    tag: { type: String, default: undefined },
    stagger: { type: Number, default: 0.05 },
  },
  setup(props, { slots }) {
    let entering = 0
    const order = () => {
      if (entering === 0) {
        queueMicrotask(() => (entering = 0))
      }
      return entering++
    }
    const settings = useMotionSettings()
    const timing = () => ({ settings, duration: props.duration, ease: props.ease })
    return () => h(TransitionGroup, {
      tag: props.tag,
      css: false,
      appear: props.appear,
      onEnter: (element: Element, done: () => void) => void enter(element, props.preset, { ...timing(), delay: (props.delay ?? 0) + order() * props.stagger }).then(done),
      onLeave: (element: Element, done: () => void) => void leave(element, props.leave ?? props.preset, timing()).then(done),
    }, slots)
  },
})
