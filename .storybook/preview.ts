import { toCss } from '@momo-framework/themes'
import type { Preset } from '@momo-framework/themes'
import { momoPreview } from '@momo-framework/themes/storybook/preview'
import { setup } from '@storybook/vue3-vite'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@momo-framework/themes/storybook/stories.css'
import '@momo-framework/themes/storybook/docs.css'
import { gsapEngine } from '../src/gsap.ts'
import { MomoMotion } from '../src/index.ts'
import '../stories/stories.css'

const testing = import.meta.env.MODE === 'test'

setup((app) => {
  app.use(MomoMotion, { engine: gsapEngine(), speed: testing ? 1000 : 1 })
})

function paint(preset: Preset): void {
  const known = document.getElementById('momo-tokens')
  const style = known ?? Object.assign(document.createElement('style'), { id: 'momo-tokens' })
  style.textContent = toCss(preset)
  if (!known) {
    document.head.append(style)
  }
}

export default {
  ...momoPreview({
    paint,
    tools: ['preset', 'primary', 'surface'],
    languages: ['en', 'ru'],
    colours: testing ? 'preset' : 'neutral',
  }),
  tags: ['autodocs'],
}
