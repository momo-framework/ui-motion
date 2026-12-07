import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { MotionGroup, motionPresetNames } from '../src/index.ts'

const meta: Meta<typeof MotionGroup> = {
  title: 'Motion/MotionGroup',
  component: MotionGroup,
  args: { preset: 'fade-up', stagger: 0.05, tag: 'ul', appear: true },
  argTypes: { preset: { control: 'select', options: motionPresetNames() }, stagger: { control: { type: 'range', min: 0, max: 0.3, step: 0.01 } } },
  parameters: { docs: { description: { component: 'A `<TransitionGroup>` on GSAP: items that enter together go one after another with `stagger` seconds between them, removed items leave with `leave`.' } } },
  render: args => ({
    components: { MotionGroup },
    setup: () => ({ args }),
    data: () => ({ items: ['Anna Hakobyan', 'Armen Petrosyan', 'Lilit Sargsyan', 'Davit Grigoryan'], next: 1 }),
    template: `
      <div class="sb-stack-sm" style="max-width: 24rem">
        <div class="sb-row">
          <button class="sb-button" @click="items.unshift('New patient ' + next++)">Add</button>
          <button class="sb-button sb-button--soft" :disabled="!items.length" @click="items.splice(0, 1)">Remove the first</button>
          <button class="sb-button sb-button--soft" @click="items = []">Clear</button>
        </div>
        <MotionGroup v-bind="args" class="sb-list">
          <li v-for="item in items" :key="item">{{ item }}</li>
        </MotionGroup>
      </div>`,
  }),
}

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const SlowStagger: Story = {
  args: { preset: 'fade-start', stagger: 0.15 },
}

export const LeaveOther: Story = {
  args: { preset: 'scale-up', leave: 'fade-end' },
}
