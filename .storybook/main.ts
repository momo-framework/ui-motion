import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { StorybookConfig } from '@storybook/vue3-vite'

process.env.STORYBOOK = 'true'

const weights = [400, 500, 700]

const fonts = weights.map(weight => `@font-face{font-family:Roboto;font-style:normal;font-weight:${weight};font-display:swap;src:url(./fonts/roboto-latin-${weight}-normal.woff2) format('woff2')}`).join('')

const mapAssets = existsSync(fileURLToPath(new URL('../assets', import.meta.url))) ? [{ from: '../assets', to: '/_maps' }] : []

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: { name: '@storybook/vue3-vite', options: { docgen: 'vue-component-meta' } },
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  docs: { defaultName: 'Docs' },
  staticDirs: ['./public', ...mapAssets],
  managerHead: head => `${head}<link rel="icon" type="image/png" href="./favicon.png"><style>${fonts}</style>`,
  viteFinal: (vite) => {
    vite.build = { ...vite.build, lib: false }
    return vite
  },
}

export default config
