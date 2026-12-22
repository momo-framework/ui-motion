import { createTheme, presets, toCss } from '@momo-framework/themes'
import type { PresetName } from '@momo-framework/themes'
import type { Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import { gsapEngine } from '../src/gsap.ts'
import { MomoMotion } from '../src/index.ts'
import '../stories/stories.css'
import './docs.css'
import { storedScheme } from './brand.ts'
import { storedLanguage } from './language.ts'
import { MomoDocsContainer, MomoDocsPage } from './docs.ts'

setup((app) => {
  app.use(MomoMotion, { engine: gsapEngine(), speed: import.meta.env.MODE === 'test' ? 1000 : 1 })
})

function applyTokens(name: string) {
  let style = document.getElementById('momo-tokens')
  if (!style) {
    style = document.createElement('style')
    style.id = 'momo-tokens'
    document.head.append(style)
  }
  style.textContent = toCss(createTheme(presets[name as PresetName] ?? presets.material, {}))
}

const item = (value: string, title = value) => ({ value, title })

const preview: Preview = {
  globalTypes: {
    preset: { description: 'Preset: durations and eases of the design language', toolbar: { title: 'Preset', icon: 'paintbrush', items: Object.keys(presets).map(n => item(n)), dynamicTitle: true } },
    scheme: { description: 'Colour scheme', toolbar: { title: 'Scheme', icon: 'mirror', items: [item('light'), item('dark')], dynamicTitle: true } },
    dir: { description: 'Direction of the text', toolbar: { title: 'Direction', icon: 'transfer', items: [item('ltr', 'LTR'), item('rtl', 'RTL')], dynamicTitle: true } },
    locale: { description: 'Language of Storybook', toolbar: { title: 'Language', icon: 'globe', items: [item('en', 'English'), item('ru', 'Русский')], dynamicTitle: true } },
  },
  initialGlobals: { preset: 'material', scheme: storedScheme(), dir: 'ltr', locale: storedLanguage() },
  decorators: [
    (story, context) => {
      const g = context.globals
      applyTokens(g.preset as string)
      document.documentElement.dataset.theme = g.scheme
      document.documentElement.dir = g.dir
      document.documentElement.lang = g.locale
      const docs = context.viewMode === 'docs'
      return { components: { story }, template: `<div class="sb-momo${docs ? ' sb-momo--docs' : ''}" dir="${g.dir}"><story /></div>` }
    },
  ],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true, sort: 'none' },
    a11y: { test: 'error' },
    docs: { container: MomoDocsContainer, page: MomoDocsPage, toc: { headingSelector: 'h2, h3', title: 'On this page' }, canvas: { sourceState: 'hidden', withToolbar: false } },
  },
  tags: ['autodocs'],
}

export default preview
