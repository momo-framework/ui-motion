import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ON_DEMAND = ['gsap', 'gsap/CustomEase', 'gsap/ScrollTrigger', 'gsap/SplitText', 'lenis']
const source = join(import.meta.dirname, '..', 'src')

describe('weight of the first load', () => {
  it('brings GSAP on the first animation, scroll plugins and smooth scroll only when a page asks for them', () => {
    const eager = readdirSync(source).flatMap((file) => {
      const text = readFileSync(join(source, file), 'utf8')
      return [...text.matchAll(/^import (?!type )[^\n]*from '([^']+)'/gm)].map(match => match[1]!).filter(name => ON_DEMAND.includes(name)).map(name => `${file}: ${name}`)
    })
    expect(eager).toEqual([])
  })
})
