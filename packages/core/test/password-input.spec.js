import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BootstrapInput from '../../bootstrap/src/components/Input.vue'
import BootstrapGroup from '../../bootstrap/src/components/InputGroup.vue'
import BasecoatInput from '../../basecoat/src/components/Input.vue'
import BasecoatGroup from '../../basecoat/src/components/InputGroup.vue'
import TerminalInput from '../../terminal/src/components/Input.vue'
import TerminalGroup from '../../terminal/src/components/InputGroup.vue'
import KonstaInput from '../../konsta/src/components/Input.vue'
import KonstaGroup from '../../konsta/src/components/InputGroup.vue'
import SlateInput from '../../slate/src/components/Input.vue'
import SlateGroup from '../../slate/src/components/InputGroup.vue'
import WebTuiInput from '../../webtui/src/components/Input.vue'
import WebTuiGroup from '../../webtui/src/components/InputGroup.vue'

const adapters = {
  bootstrap: [BootstrapInput, BootstrapGroup], basecoat: [BasecoatInput, BasecoatGroup],
  terminal: [TerminalInput, TerminalGroup], konsta: [KonstaInput, KonstaGroup], slate: [SlateInput, SlateGroup],
  webtui: [WebTuiInput, WebTuiGroup]
}
const wrappers = []
afterEach(() => wrappers.splice(0).forEach(({ wrapper, form }) => { wrapper.unmount(); form.remove() }))
function render(component, props = {}, slots = {}) {
  const form = document.createElement('form')
  document.body.append(form)
  const wrapper = mount(component, {
    attachTo: form, props: { type: 'password', modelValue: 'secreto-123', label: 'Contraseña', ...props },
    attrs: { class: 'custom-input', 'data-test': 'password' }, slots
  })
  wrappers.push({ wrapper, form })
  return { wrapper, form }
}

for (const [name, components] of Object.entries(adapters)) {
  describe.each(components.map((component, index) => [index ? 'InputGroup' : 'Input', component]))(`${name} %s password visibility`, (kind, component) => {
    it('toggles the existing input without submitting, changing the value or emitting field events', async () => {
      const { wrapper, form } = render(component, { autocomplete: 'current-password', name: 'password', required: true })
      const input = wrapper.get('input')
      const original = input.element
      const button = wrapper.get('button')
      const submit = vi.fn(event => event.preventDefault())
      form.addEventListener('submit', submit)
      expect(input.attributes('type')).toBe('password')
      expect(button.find('path[d="m3 3 18 18"]').exists()).toBe(true)
      expect(button.attributes('aria-label')).toBe('Mostrar contraseña')
      expect(button.attributes('aria-controls')).toBe(input.attributes('id'))
      expect(button.attributes('type')).toBe('button')
      expect(button.get('svg').attributes('aria-hidden')).toBe('true')
      input.element.focus()
      input.element.setSelectionRange(2, 5)
      await button.trigger('mousedown')
      button.element.click()
      await flushPromises()
      expect(document.activeElement).toBe(original)
      expect(input.element.selectionStart).toBe(2)
      expect(input.element.selectionEnd).toBe(5)
      expect(wrapper.get('input').element).toBe(original)
      expect(input.attributes('type')).toBe('text')
      expect(button.find('path[d="m3 3 18 18"]').exists()).toBe(false)
      expect(input.element.value).toBe('secreto-123')
      expect(input.classes()).toContain('custom-input')
      expect(input.attributes('data-test')).toBe('password')
      expect(input.attributes('autocomplete')).toBe('current-password')
      expect(input.attributes('name')).toBe('password')
      expect(input.element.required).toBe(true)
      expect(button.attributes('aria-label')).toBe('Ocultar contraseña')
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.emitted('input')).toBeUndefined()
      expect(wrapper.emitted('change')).toBeUndefined()
      expect(wrapper.emitted('blur')).toBeUndefined()
      expect(submit).not.toHaveBeenCalled()
      await button.trigger('click')
      expect(input.attributes('type')).toBe('password')
      expect(button.find('path[d="m3 3 18 18"]').exists()).toBe(true)
      await input.setValue('otro-secreto')
      expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['otro-secreto'])
      await button.trigger('click')
      await input.setValue('1234')
      expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['1234'])
    })

    it('retains validation, labels, help and errors while toggling', async () => {
      const validator = vi.fn(() => 'Contraseña corta')
      const { wrapper } = render(component, { floating: kind === 'Input', help: 'Usa al menos ocho caracteres', validator })
      const input = wrapper.get('input')
      await input.trigger('blur')
      await flushPromises()
      const describedBy = input.attributes('aria-describedby')
      expect(input.attributes('aria-invalid')).toBe('true')
      for (const id of describedBy.split(' ')) expect(document.getElementById(id)).toBeTruthy()
      expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
      validator.mockClear()
      await wrapper.get('button').trigger('click')
      expect(input.attributes('aria-describedby')).toBe(describedBy)
      expect(input.attributes('aria-invalid')).toBe('true')
      expect(wrapper.text()).toContain('Contraseña corta')
      expect(validator).not.toHaveBeenCalled()
      if (name === 'bootstrap' && kind === 'Input') {
        const children = wrapper.get('.form-floating').element.children
        expect([...children].map(child => child.tagName)).toEqual(['INPUT', 'LABEL', 'BUTTON'])
      }
    })

    it('disables the toggle with the input and resets visibility on type/disabled changes', async () => {
      const { wrapper } = render(component, { disabled: true })
      expect(wrapper.get('button').element.disabled).toBe(true)
      await wrapper.get('button').trigger('click')
      expect(wrapper.get('input').attributes('type')).toBe('password')
      await wrapper.setProps({ disabled: false })
      await wrapper.get('button').trigger('click')
      expect(wrapper.get('input').attributes('type')).toBe('text')
      await wrapper.setProps({ disabled: true })
      expect(wrapper.get('input').attributes('type')).toBe('password')
      await wrapper.setProps({ disabled: false, type: 'email' })
      expect(wrapper.find('button').exists()).toBe(false)
      await wrapper.setProps({ type: 'password' })
      expect(wrapper.get('input').attributes('type')).toBe('password')
    })

    it('allows focusing and revealing a readonly password', async () => {
      const { wrapper } = render(component, { readonly: true })
      const button = wrapper.get('button')
      button.element.focus()
      expect(document.activeElement).toBe(button.element)
      expect(button.element.disabled).toBe(false)
      await button.trigger('click')
      expect(wrapper.get('input').element.readOnly).toBe(true)
      expect(wrapper.get('input').attributes('type')).toBe('text')
      expect(document.activeElement).toBe(button.element)
    })

    if (kind === 'InputGroup') it('preserves prefix/suffix text and slots around the toggle', async () => {
      const { wrapper } = render(component, { prefix: 'Clave', suffix: 'Privada' }, { prefix: '<span>Antes</span>', suffix: '<button type="button">Copiar</button>' })
      expect(wrapper.findComponent(components[0]).exists()).toBe(true)
      expect(wrapper.get('label').element.closest('.ui-input-group')).toBeNull()
      const toggle = wrapper.get('button[aria-controls]')
      if (name === 'webtui') expect(toggle.element.closest('.wt-input-box[box-="round"]')).not.toBeNull()
      expect(wrapper.text()).toContain('ClaveAntes')
      expect(wrapper.text()).toContain('PrivadaCopiar')
      await toggle.trigger('click')
      expect(wrapper.get('input').attributes('type')).toBe('text')
      expect(wrapper.get('button[aria-controls] + span').text()).toBe('Privada')
    })
  })
}
