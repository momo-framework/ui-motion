import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Transition } from 'vue'
import { motionTransition, pageTransition } from '../src/index.ts'

const meta: Meta = {
  title: 'Motion/Transitions',
  parameters: { docs: { description: { component: '`motionTransition(preset, options)` and `pageTransition(preset)` return the props of a `<Transition>`: use them on `<RouterView>` or any element of your own.' } } },
}

export default meta
type Story = StoryObj

export const Pages: Story = {
  parameters: { docs: { description: { story: '`pageTransition(\'fade-up\')` is `out-in`: the old page leaves, then the new one enters.' } } },
  render: () => ({
    components: { Transition },
    setup: () => ({ page: pageTransition('fade-up'), pages: ['Calendar', 'Patients', 'Reports'] }),
    data: () => ({ current: 'Calendar' }),
    template: `
      <div class="sb-stack-sm" style="max-width: 28rem">
        <nav class="sb-row" aria-label="Pages">
          <button v-for="name in pages" :key="name" :class="['sb-button', name === current ? '' : 'sb-button--soft']" :aria-current="name === current ? 'page' : undefined" @click="current = name">{{ name }}</button>
        </nav>
        <Transition v-bind="page"><div :key="current" class="sb-tile" style="min-height: 10rem">{{ current }}</div></Transition>
      </div>`,
  }),
}

export const Panel: Story = {
  render: () => ({
    components: { Transition },
    setup: () => ({ panel: motionTransition('slide-end', { leave: 'fade' }) }),
    data: () => ({ open: false }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start; min-height: 10rem">
        <button class="sb-button" :aria-expanded="open" @click="open = !open">Filters</button>
        <Transition v-bind="panel"><div v-if="open" class="sb-tile" style="width: 16rem">Doctor, service, date</div></Transition>
      </div>`,
  }),
}
