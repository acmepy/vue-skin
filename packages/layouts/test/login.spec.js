import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { createVueSkin } from '@vue-skin/core'
import Slate from '../../slate/src/index.js'
import { UiLogin } from '../src/index.js'

const components = {
  UiIcon: { template: '<span />' },
  UiInput: { props: ['modelValue', 'type', 'label'], emits: ['update:modelValue'], template: '<input :type="type" :value="modelValue" :aria-label="label" @input="$emit(\'update:modelValue\', $event.target.value)" />' },
  UiCheckbox: { props: ['modelValue', 'label'], emits: ['update:modelValue'], template: '<label><input type="checkbox" :checked="modelValue" @change="$emit(\'update:modelValue\', $event.target.checked)" />{{ label }}</label>' },
  UiButton: { props: ['type', 'loading', 'disabled'], template: '<button :type="type" :disabled="disabled || loading"><slot /></button>' }
}

describe('UiLogin', () => {
  it('makes the Slate submit button as wide as the form using shared layout styles', () => {
    const require = createRequire(import.meta.url)
    const source = readFileSync(require.resolve('../src/Login.vue'), 'utf8')
    const style = document.createElement('style')
    style.textContent = source.match(/<style>([\s\S]*?)<\/style>/)[1]
    document.head.append(style)
    const wrapper = mount(UiLogin, {
      attachTo: document.body,
      global: { plugins: [createVueSkin({ adapter: Slate, theme: { persist: false } })] }
    })
    try {
      const button = wrapper.get('button[type="submit"]')
      expect(button.classes()).toContain('sl-button')
      expect(getComputedStyle(button.element).width).toBe('100%')
    } finally {
      wrapper.unmount()
      style.remove()
    }
  })

  it('binds credentials and emits them on submit', async () => {
    const wrapper = mount(UiLogin, {
      props: { email: 'ana@example.com', password: 'secret', remember: true, fullHeight: false },
      global: { components }
    })

    expect(wrapper.text()).toContain('Iniciar sesión')
    expect(wrapper.find('main').classes()).not.toContain('ui-login-full-height')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')?.[0]).toEqual([{ email: 'ana@example.com', password: 'secret', remember: true }])
  })
})
