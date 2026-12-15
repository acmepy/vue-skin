import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Bootstrap from '../../bootstrap/src/index.js'
import Basecoat from '../../basecoat/src/index.js'
import Konsta from '../../konsta/src/index.js'
import Slate from '../../slate/src/index.js'
import Terminal from '../../terminal/src/index.js'
import WebTui from '../../webtui/src/index.js'

const wrappers = []
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()))
for (const adapter of [Bootstrap, Basecoat, Konsta, Slate, Terminal, WebTui]) {
  describe.each(['Input', 'InputGroup', 'InputLookup'])(adapter.name + ' %s inline label', name => {
    function render(props = {}) {
      const wrapper = mount(adapter.components[name], { props: { label: 'Ciudad:', modelValue: 'ASU', help: 'Ayuda', error: 'Error', ...props }, attrs: { 'data-test': 'code' } })
      wrappers.push(wrapper)
      return wrapper
    }
    it('defaults to top and toggles the label position while retaining value, ID and associations', async () => {
      const wrapper = render()
      const id = wrapper.get('input').attributes('id')
      expect(wrapper.find('[class*="field-inline"]').exists()).toBe(false)
      await wrapper.setProps({ labelPosition: 'inline' })
      const field = wrapper.get('[class*="field-inline"]')
      const input = wrapper.get('input')
      expect(input.attributes('label-position')).toBeUndefined()
      expect(input.attributes('id')).toBe(id)
      expect(input.element.value).toBe('ASU')
      expect(input.attributes('data-test')).toBe('code')
      expect(field.get('label').attributes('for')).toBe(id)
      expect(field.get('label').element.parentElement).toBe(field.element)
      for (const described of input.attributes('aria-describedby').split(' ')) {
        const message = wrapper.get('[id="' + described + '"]')
        expect(message.element.parentElement).toBe(field.element)
      }
      await input.setValue('ENC')
      expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['ENC'])
      if (name !== 'Input') expect(field.get('.input-group').exists()).toBe(true)
      await wrapper.setProps({ labelPosition: 'top' })
      expect(wrapper.find('[class*="field-inline"]').exists()).toBe(false)
    })
    it('gives inline precedence over floating and does not reserve space without a label', async () => {
      const wrapper = render({ labelPosition: 'inline', floating: true })
      expect(wrapper.find('[class*="field-inline"]').exists()).toBe(true)
      expect(wrapper.find('.form-floating, [class$="floating-label"], .wt-input-legend').exists()).toBe(false)
      await wrapper.setProps({ label: undefined })
      expect(wrapper.find('[class*="field-inline"]').exists()).toBe(false)
      expect(wrapper.find('label').exists()).toBe(false)
    })
  })
}

