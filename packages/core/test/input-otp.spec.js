import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createVueSkin } from '../src/index.js'
import { UiOtpVerification } from '@vue-skin/layouts'
import bootstrap from '../../bootstrap/src/index.js'
import basecoat from '../../basecoat/src/index.js'
import terminal from '../../terminal/src/index.js'
import konsta from '../../konsta/src/index.js'
import slate from '../../slate/src/index.js'
const wrappers = []
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()))
for (const adapter of [bootstrap, basecoat, terminal, konsta, slate]) {
  describe(adapter.name + ' OTP', () => {
    function render(props = {}, component = adapter.components.InputOtp) {
      const wrapper = mount(component, { props, global: { plugins: [createVueSkin({ adapter, theme: { persist: false } })] } })
      wrappers.push(wrapper)
      return wrapper
    }
    it('uses one accessible input, six decorative cells and keeps leading zeroes', async () => {
      const wrapper = render({ modelValue: '012345', name: 'code', label: 'Code', help: 'Help' })
      expect(wrapper.findAll('input')).toHaveLength(1)
      expect(wrapper.findAll('[data-otp-slot]')).toHaveLength(6)
      const input = wrapper.get('input')
      expect(input.element.value).toBe('012345')
      expect(input.attributes('autocomplete')).toBe('one-time-code')
      expect(input.attributes('inputmode')).toBe('numeric')
      expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
      expect(input.attributes('aria-describedby')).toBeTruthy()
      expect(wrapper.get('[aria-hidden="true"]').text()).toBe('012345')
      await input.setValue('123456')
      expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['123456'])
    })
    it('pastes plain and delimited codes, rejects invalid characters and truncates excess', async () => {
      const wrapper = render({ groupSize: 2, separator: '-' })
      const input = wrapper.get('input')
      async function paste(text) { input.element.setSelectionRange(0, input.element.value.length); await input.trigger('paste', { clipboardData: { getData: () => text } }); await flushPromises() }
      await paste('01-23-45')
      expect(input.element.value).toBe('012345')
      expect(wrapper.get('[aria-hidden="true"]').text()).toBe('01-23-45')
      await paste('12AB56')
      expect(input.element.value).toBe('012345')
      await paste('987654321')
      expect(input.element.value).toBe('987654')
      await wrapper.setProps({ mode: 'alphanumeric' })
      await paste('a1-B2-c3')
      expect(input.element.value).toBe('a1B2c3')
    })
    it('overwrites the selected cell and permits native deletion', async () => {
      const wrapper = render({ modelValue: '123456' })
      const input = wrapper.get('input')
      input.element.setSelectionRange(2, 2)
      await input.trigger('beforeinput', { inputType: 'insertText', data: '9' })
      await flushPromises()
      expect(input.element.value).toBe('129456')
      expect(input.element.selectionStart).toBe(3)
      await input.setValue('12945')
      expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['12945'])
    })
    it('tracks keyboard selection and synchronizes external model changes', async () => {
      const wrapper = render({ modelValue: '123456' })
      const input = wrapper.get('input')
      await input.trigger('focus')
      input.element.setSelectionRange(3, 3)
      await input.trigger('keyup', { key: 'ArrowRight' })
      expect(wrapper.findAll('[data-otp-slot]')[3].classes()).toContain('is-active')
      await wrapper.setProps({ modelValue: '987654' })
      expect(input.element.value).toBe('987654')
      expect(wrapper.get('[aria-hidden="true"]').text()).toBe('987654')
      await input.trigger('blur')
      expect(wrapper.findAll('.is-active')).toHaveLength(0)
    })
    it('masks slots and native input, propagates disabled and readonly states', async () => {
      const wrapper = render({ modelValue: '123456', password: true, disabled: true })
      expect(wrapper.get('input').attributes('type')).toBe('password')
      expect(wrapper.get('[aria-hidden="true"]').text()).toBe('••••••')
      await wrapper.get('input').trigger('paste', { clipboardData: { getData: () => '987654' } })
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.get('input').element.disabled).toBe(true)
      await wrapper.setProps({ disabled: false, readonly: true })
      expect(wrapper.get('input').element.readOnly).toBe(true)
      await wrapper.get('input').trigger('beforeinput', { inputType: 'insertText', data: '9' })
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })
    it('validates completeness, async validators and external errors', async () => {
      const validator = vi.fn(async () => 'Invalid code')
      const wrapper = render({ modelValue: '12', required: true, validator })
      expect(await wrapper.vm.validate()).toBe(false)
      expect(validator).not.toHaveBeenCalled()
      await wrapper.setProps({ modelValue: '123456' })
      expect(await wrapper.vm.validate()).toBe(false)
      expect(wrapper.text()).toContain('Invalid code')
      await wrapper.setProps({ validator: () => true, error: 'Expired' })
      expect(await wrapper.vm.validate()).toBe(false)
      expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
      const errorId = wrapper.get('input').attributes('aria-describedby')
      expect(wrapper.get('[id="' + errorId + '"]').text()).toBe('Expired')
    })
    it('only submits complete valid codes and emits resend separately', async () => {
      const wrapper = render({ modelValue: '12', fullHeight: false }, UiOtpVerification)
      const footer = wrapper.getComponent(adapter.components.Card).vm.$slots.footer()
      expect(footer[0].props.class).toBe('ui-otp-verification-actions')
      expect(wrapper.get('.ui-otp-verification-actions button[type="submit"]').text()).toBe('Verificar')
      expect(wrapper.get('.ui-otp-verification-actions button[type="button"]').text()).toBe('Reenviar código')
      expect(wrapper.get('input').element.closest('footer')).toBeNull()
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(wrapper.emitted('submit')).toBeUndefined()
      await wrapper.setProps({ modelValue: '123456' })
      await wrapper.get('form').trigger('submit')
      await flushPromises()
      expect(wrapper.emitted('submit')).toEqual([['123456']])
      await wrapper.get('button[type="button"]').trigger('click')
      expect(wrapper.emitted('resend')).toHaveLength(1)
      await wrapper.setProps({ loading: true })
      await wrapper.get('form').trigger('submit')
      expect(wrapper.emitted('submit')).toHaveLength(1)
    })
  })
}
