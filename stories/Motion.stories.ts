import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Motion, motionPresetNames } from '../src/index.ts'

const docs = (component: string) => ({ docs: { description: { component } } })
const note = (story: string) => ({ docs: { description: { story } } })

const meta: Meta<typeof Motion> = {
  title: 'Motion/Motion',
  component: Motion,
  args: { preset: 'fade-up', appear: true },
  argTypes: {
    preset: { control: 'select', options: motionPresetNames() },
    leave: { control: 'select', options: [undefined, ...motionPresetNames()] },
    mode: { control: 'inline-radio', options: ['default', 'out-in', 'in-out'] },
    duration: { control: { type: 'number', min: 0, step: 0.05 } },
    delay: { control: { type: 'number', min: 0, step: 0.05 } },
  },
  parameters: docs(`
A \`<Transition>\` on GSAP with a preset by name. The element enters with \`preset\` and leaves with \`leave\` or the same preset backwards.

- 43 presets, \`start\` and \`end\` follow the direction of the page.
- Durations and eases come from the \`--m-motion-*\` tokens of the preset: switch the preset in the toolbar and Material moves differently from Fluent.
- \`mode: 'out-in'\` swaps two elements one after the other.
- Reduced motion of the system turns every preset into a short fade.
`),
  render: args => ({
    components: { Motion },
    setup: () => ({ args }),
    data: () => ({ shown: true }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start; min-height: 9rem">
        <button class="sb-button" @click="shown = !shown">{{ shown ? 'Hide' : 'Show' }}</button>
        <Motion v-bind="args"><div v-if="shown" class="sb-tile" style="width: 14rem">{{ args.preset }}</div></Motion>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Presets: Story = {
  parameters: note('Every preset on its own tile. Replay plays them all again.'),
  render: () => ({
    components: { Motion },
    setup: () => ({ names: motionPresetNames() }),
    data: () => ({ round: 0 }),
    template: `
      <div class="sb-stack">
        <button class="sb-button" style="justify-self: start" @click="round++">Replay</button>
        <div class="sb-grid" style="grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr))">
          <Motion v-for="name in names" :key="name + round" :preset="name" appear>
            <div class="sb-tile">{{ name }}</div>
          </Motion>
        </div>
      </div>`,
  }),
}

export const Swap: Story = {
  parameters: note('`mode="out-in"` with a `key`: the old step leaves before the new one enters, as in a wizard.'),
  render: () => ({
    components: { Motion },
    data: () => ({ step: 1 }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start">
        <div class="sb-row">
          <button class="sb-button sb-button--soft" :disabled="step === 1" @click="step--">Back</button>
          <button class="sb-button" :disabled="step === 3" @click="step++">Next</button>
        </div>
        <Motion preset="slide-start" leave="fade" mode="out-in">
          <div :key="step" class="sb-tile" style="width: 18rem">Step {{ step }} of 3</div>
        </Motion>
      </div>`,
  }),
}

export const Timing: Story = {
  parameters: note('`duration` and `delay` in seconds and `ease` of GSAP override the tokens for one element.'),
  render: () => ({
    components: { Motion },
    data: () => ({ round: 0 }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start">
        <button class="sb-button" @click="round++">Replay</button>
        <div class="sb-row">
          <Motion :key="'a' + round" preset="drop" :duration="0.2" appear><div class="sb-tile" style="width: 8rem">0.2 s</div></Motion>
          <Motion :key="'b' + round" preset="drop" :duration="0.8" appear><div class="sb-tile" style="width: 8rem">0.8 s</div></Motion>
          <Motion :key="'c' + round" preset="drop" :delay="0.4" appear><div class="sb-tile" style="width: 8rem">delay 0.4</div></Motion>
          <Motion :key="'d' + round" preset="drop" ease="bounce.out" :duration="1" appear><div class="sb-tile" style="width: 8rem">bounce.out</div></Motion>
        </div>
      </div>`,
  }),
}

export const OwnPreset: Story = {
  parameters: note('A preset as an object: `from` takes the direction of the page, `pace` picks a duration of the tokens. `defineMotionPreset` registers it under a name.'),
  render: () => ({
    components: { Motion },
    setup: () => ({ spin: { from: ({ rtl }: { rtl: boolean }) => ({ opacity: 0, rotation: rtl ? 90 : -90, scale: 0.6 }), pace: 'slow', ease: 'back.out(2)' } }),
    data: () => ({ round: 0 }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start">
        <button class="sb-button" @click="round++">Replay</button>
        <Motion :key="round" :preset="spin" appear><div class="sb-tile" style="width: 10rem">spin-in</div></Motion>
      </div>`,
  }),
}
