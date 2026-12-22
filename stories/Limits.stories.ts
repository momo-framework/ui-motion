import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { trouble } from '../.storybook/engine.ts'
import { Motion, vMagnetic, vReveal } from '../src/index.ts'

const note = (story: string) => ({ docs: { description: { story } } })

const meta: Meta = {
  title: 'Motion/Without motion',
  parameters: { docs: { description: { component: 'What stays on the page when the system asks for less motion, when GSAP does not load and when an element leaves the page.' } } },
}

export default meta
type Story = StoryObj

const testing = import.meta.env.MODE === 'test'

const system = (calm: boolean) => () => {
  const real = globalThis.matchMedia
  globalThis.matchMedia = query => (query.includes('prefers-reduced-motion') ? Object.assign(new EventTarget(), { matches: calm, media: query }) as MediaQueryList : real(query))
  return () => {
    globalThis.matchMedia = real
  }
}

export const Reduced: Story = {
  parameters: note('The system asks for less motion. `Motion` with `drop` only fades, `v-reveal` leaves the text where it is and never hides it.'),
  beforeEach: system(true),
  render: () => ({
    components: { Motion },
    directives: { reveal: vReveal },
    data: () => ({ shown: false }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start; min-height: 12rem">
        <button class="sb-button" @click="shown = !shown">{{ shown ? 'Hide' : 'Show' }}</button>
        <Motion preset="drop"><div v-if="shown" class="sb-tile" style="width: 14rem">Moved without a jump</div></Motion>
        <h2 v-reveal="'zoom-in'" class="sb-hero">Visible at once</h2>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const title = canvas.getByRole('heading', { name: 'Visible at once' })
    await expect(title).toBeVisible()
    await expect(getComputedStyle(title).transform).toBe('none')
    await userEvent.click(canvas.getByRole('button', { name: 'Show' }))
    const tile = canvas.getByText('Moved without a jump')
    await expect(getComputedStyle(tile).transform).toBe('none')
    await waitFor(() => expect(getComputedStyle(tile).opacity).toBe('1'))
    await userEvent.click(canvas.getByRole('button', { name: 'Hide' }))
    await waitFor(() => expect(tile).not.toBeInTheDocument())
  },
}

export const LoadFailed: Story = {
  parameters: note('The chunk that splits a text into words did not load. The title stays on the page as it was written, the reason goes to the console.'),
  beforeEach: () => {
    trouble.split = true
    trouble.refused = 0
    const giveBack = system(false)()
    return () => {
      giveBack()
      trouble.split = false
    }
  },
  render: () => ({
    directives: { reveal: vReveal },
    template: `<h2 v-reveal="{ split: 'words', preset: 'blur-up' }" class="sb-hero">A smile in one visit</h2>`,
  }),
  play: async ({ canvasElement }) => {
    const title = within(canvasElement).getByRole('heading', { name: 'A smile in one visit' })
    if (testing) {
      await waitFor(() => expect(trouble.refused).toBe(1))
      await expect(title.children).toHaveLength(0)
    }
    await waitFor(() => expect(title).toBeVisible())
    await expect(getComputedStyle(title).opacity).toBe('1')
  },
}

export const Removed: Story = {
  parameters: note('An element that leaves the page takes its watcher of the scroll and its listeners of the pointer with it.'),
  beforeEach: system(false),
  render: () => ({
    directives: { reveal: vReveal, magnetic: vMagnetic },
    data: () => ({ shown: true }),
    template: `
      <div class="sb-stack-sm" style="justify-items: start; min-height: 12rem">
        <button class="sb-button sb-button--soft" @click="shown = !shown">{{ shown ? 'Remove' : 'Bring back' }}</button>
        <template v-if="shown">
          <p v-reveal="{ preset: 'fade-up', once: false }" class="sb-tile" style="margin: 0">Watched by the scroll</p>
          <button v-magnetic class="sb-button">Pulled to the pointer</button>
        </template>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const watched = canvas.getByText('Watched by the scroll')
    const pulled = canvas.getByRole('button', { name: 'Pulled to the pointer' })
    const triggers = () => ScrollTrigger.getAll().filter(({ trigger }) => trigger === watched)
    const pull = () => {
      const { right, bottom } = pulled.getBoundingClientRect()
      return fireEvent.pointerMove(pulled, { pointerType: 'mouse', clientX: right, clientY: bottom })
    }
    await waitFor(() => expect(triggers()).toHaveLength(1))
    await waitFor(() => expect(watched).toBeVisible())
    await waitFor(async () => {
      await pull()
      await expect(pulled.style.transform).toMatch(/translate/)
    })
    await userEvent.click(canvas.getByRole('button', { name: 'Remove' }))
    await expect(triggers()).toHaveLength(0)
    const last = pulled.style.transform
    await pull()
    await new Promise(resolve => requestAnimationFrame(resolve))
    await expect(pulled.style.transform).toBe(last)
  },
}
