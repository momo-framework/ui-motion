import { mount } from '@vue/test-utils'
import { gsap } from 'gsap'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { Motion, MotionGroup, motionTransition, pageTransition } from '../src/index.ts'

const settle = () => new Promise(resolve => setTimeout(resolve, 80))

const real = { stubs: { 'transition': false, 'transition-group': false } }

describe('transitions', () => {
  it('plays a preset in and another out', async () => {
    const shown = ref(false)
    const wrapper = mount(defineComponent({
      setup: () => () => h(Motion, { preset: 'fade-up', leave: 'fade', duration: 0.05, delay: 0, ease: 'none', mode: 'out-in' }, () => (shown.value ? h('p', { id: 'p' }, 'hi') : null)),
    }), { attachTo: document.body, global: real })
    shown.value = true
    await nextTick()
    expect(document.getElementById('p')!.style.opacity).toBe('0')
    await settle()
    expect(document.getElementById('p')!.style.opacity).toBe('')
    shown.value = false
    await settle()
    await nextTick()
    expect(document.getElementById('p')).toBeNull()
    wrapper.unmount()
  })

  it('staggers the items that enter together and fades out the ones that leave', async () => {
    const items = ref([1])
    const wrapper = mount(defineComponent({
      setup: () => () => h(MotionGroup, { tag: 'ul', preset: 'fade', stagger: 0.5 }, () => items.value.map(n => h('li', { key: n, id: `i${n}` }, n))),
    }), { attachTo: document.body, global: real })
    items.value = [1, 2, 3]
    await nextTick()
    const delay = (id: string) => gsap.getTweensOf(document.getElementById(id))[0]!.delay()
    expect(delay('i2')).toBe(0)
    expect(delay('i3')).toBe(0.5)
    await new Promise(resolve => setTimeout(resolve, 200))
    items.value = [1]
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(document.getElementById('i3')).toBeNull()
    items.value = [1, 4]
    await nextTick()
    await settle()
    expect(document.getElementById('i4')!.style.opacity).toBe('')
    wrapper.unmount()
  })

  it('gives page transitions out-in by default', () => {
    expect(pageTransition().mode).toBe('out-in')
    expect(pageTransition('slide-up', { mode: 'in-out' }).mode).toBe('in-out')
    expect(motionTransition('fade').css).toBe(false)
  })
})
