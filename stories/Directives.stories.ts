import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { vMagnetic, vParallax, vReveal } from '../src/index.ts'

const note = (story: string) => ({ docs: { description: { story } } })

const meta: Meta = {
  title: 'Motion/Directives',
  parameters: {
    docs: {
      description: {
        component: `
Three directives on GSAP. ScrollTrigger and SplitText load only when a directive needs them.

- \`v-reveal\` plays a preset when the element scrolls into view: the element, its \`children\` one after another, or its words, lines or letters with \`split\`.
- \`v-parallax\` moves the element slower or faster than the scroll, \`0.3\` or \`{ speed, axis }\`.
- \`v-magnetic\` pulls a button towards the pointer.
`,
      },
    },
  },
}

export default meta
type Story = StoryObj

const scroller = (inner: string) => `
  <div class="sb-scroll" tabindex="0" role="region" aria-label="Scroll the story">
    <section><span class="sb-caption">Scroll down</span></section>
    ${inner}
    <section><span class="sb-caption">The end</span></section>
  </div>`

export const Reveal: Story = {
  parameters: note('`v-reveal` with a preset, with `children` and with `split: \'words\'`.'),
  render: () => ({
    directives: { reveal: vReveal },
    template: scroller(`
      <section><div v-reveal="'zoom-in'" class="sb-tile" style="width: 16rem">zoom-in</div></section>
      <section><ul v-reveal="{ children: true, preset: 'fade-start', stagger: 0.1 }" class="sb-list" style="width: 18rem"><li>Cleaning</li><li>Fillings</li><li>Implants</li><li>Braces</li></ul></section>
      <section><h2 v-reveal="{ split: 'words', preset: 'blur-up' }" class="sb-hero">A smile in one visit</h2></section>
    `),
  }),
}

export const Letters: Story = {
  render: () => ({
    directives: { reveal: vReveal },
    template: scroller(`<section><h2 v-reveal="{ split: 'chars', preset: 'drop', stagger: 0.03 }" class="sb-hero">Momo motion</h2></section>`),
  }),
}

export const Parallax: Story = {
  parameters: note('Three layers at `0.2`, `0.5` and `-0.3` of the scroll.'),
  render: () => ({
    directives: { parallax: vParallax },
    template: scroller(`
      <section style="position: relative; min-height: 26rem">
        <div class="sb-row" style="gap: 2rem">
          <div v-parallax="0.2" class="sb-tile" style="width: 8rem">0.2</div>
          <div v-parallax="0.5" class="sb-tile" style="width: 8rem">0.5</div>
          <div v-parallax="-0.3" class="sb-tile" style="width: 8rem">-0.3</div>
          <div v-parallax="{ speed: 0.4, axis: 'x' }" class="sb-tile" style="width: 8rem">x 0.4</div>
        </div>
      </section>
    `),
  }),
}

export const Magnetic: Story = {
  parameters: note('Move the pointer near the buttons.'),
  render: () => ({
    directives: { magnetic: vMagnetic },
    template: `
      <div class="sb-row" style="gap: 3rem; padding: 3rem">
        <button v-magnetic class="sb-button">Book a visit</button>
        <button v-magnetic class="sb-button sb-button--soft">Call us</button>
      </div>`,
  }),
}
