import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, it } from 'vitest'
import WebTui from '../src/index.js'
import { adapterSuite } from '../../../tests/adapters/shared.js'

adapterSuite(WebTui, 'wt')

it('ships the scoped WebTUI indicators for unchecked and checked radio buttons', () => {
  const cssPath = createRequire(import.meta.url).resolve('../src/styles/webtui.css')
  const webtuiCss = readFileSync(cssPath, 'utf8')
  expect(webtuiCss).toMatch(/:where\(\[data-ui-webtui\]\) input\[type=radio\]\{[^}]*--placeholder-content:\s*"\( \)"/)
  expect(webtuiCss).toMatch(/:where\(\[data-ui-webtui\]\) input\[type=radio\]:checked:after/)
})

it('maps button sizing, outline and pill badges to WebTUI attributes', () => {
  const button = mount(WebTui.components.Button, { props: { size: 'sm', variant: 'outline-primary', loading: true } })
  const badge = mount(WebTui.components.Badge, { props: { variant: 'success', pill: true } })
  try {
    expect(button.attributes()).toMatchObject({ 'is-': 'button', 'size-': 'small', 'box-': 'square', 'aria-busy': 'true' })
    expect(button.element.disabled).toBe(true)
    expect(badge.attributes()).toMatchObject({ 'is-': 'badge', 'cap-': 'round', 'data-tone': 'success' })
  } finally {
    button.unmount()
    badge.unmount()
  }
})

it('anchors its official popover to the end and restores trigger focus after Escape', async () => {
  const wrapper = mount(WebTui.components.Dropdown, {
    attachTo: document.body,
    props: { label: 'Opciones', align: 'end', items: [{ label: 'Oculto', disabled: true }, { label: 'Editar' }] }
  })
  try {
    expect(wrapper.get('details').attributes('is-')).toBe('popover')
    const trigger = wrapper.get('summary')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    const menu = wrapper.get('[role="menu"]')
    expect(menu.attributes('position-')).toBe('baseline-right bottom')
    expect(document.activeElement.textContent).toBe('Editar')
    await menu.trigger('keydown', { key: 'Escape' })
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(trigger.element)
  } finally { wrapper.unmount() }
})

it('loads native styles for the accordion, dialog, popover and textarea', () => {
  const cssPath = createRequire(import.meta.url).resolve('../src/styles/webtui.css')
  const css = readFileSync(cssPath, 'utf8')
  for (const selector of ['details[is-~=accordion]', 'dialog[size-=full]', 'details[is-~=popover]', 'textarea']) {
    expect(css).toContain(':where([data-ui-webtui]) ' + selector)
  }
})

it('uses the shared labeled box for multiline input and associates its error', async () => {
  const wrapper = mount(WebTui.components.Textarea, {
    props: { id: 'notes', label: 'Notas', rows: 4, error: 'Revisa las notas' }
  })
  try {
    const box = wrapper.get('[box-="round"]')
    const textarea = box.get('textarea')
    expect(box.get('label').attributes('for')).toBe(textarea.attributes('id'))
    expect(box.attributes('data-invalid')).toBe('true')
    expect(textarea.attributes('aria-describedby')).toContain(wrapper.get('[role="alert"]').attributes('id'))
    expect(textarea.attributes('rows')).toBe('4')
    await textarea.setValue('Primera línea\nSegunda línea')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Primera línea\nSegunda línea']])
  } finally { wrapper.unmount() }
})

it('shows autocomplete suggestions within the same labeled box as an input', async () => {
  const wrapper = mount(WebTui.components.Autocomplete, {
    props: { id: 'client', label: 'Cliente', data: ['Ana', 'Andrés', 'Bruno'] }
  })
  try {
    const box = wrapper.get('[box-="round"]')
    const input = box.get('[role="combobox"]')
    expect(box.get('label').attributes('for')).toBe(input.attributes('id'))
    await input.trigger('focus')
    await input.setValue('An')
    const list = box.get('[role="listbox"]')
    expect(input.attributes('aria-controls')).toBe(list.attributes('id'))
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('select')).toEqual([['Ana']])
    expect(input.attributes('aria-expanded')).toBe('false')
  } finally { wrapper.unmount() }
})

it('uses the official WebTUI switch markup and reflects its accessible state', async () => {
  const wrapper = mount(WebTui.components.Switch, {
    props: { id: 'notifications', label: 'Notificaciones', modelValue: 'off', trueValue: 'on', falseValue: 'off' }
  })
  try {
    const label = wrapper.get('label[for="notifications"]')
    const input = label.get('input[type="checkbox"][is-="switch"][role="switch"]')
    expect(input.attributes('aria-checked')).toBe('false')
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['on']])
    await wrapper.setProps({ modelValue: 'on', disabled: true })
    expect(input.attributes('aria-checked')).toBe('true')
    expect(input.element.disabled).toBe(true)
  } finally { wrapper.unmount() }
})

it('renders the official WebTUI checkbox while keeping its native label and values', async () => {
  const wrapper = mount(WebTui.components.Checkbox, {
    props: { id: 'remember', label: 'Recordarme', modelValue: 'no', trueValue: 'yes', falseValue: 'no' }
  })
  try {
    const input = wrapper.get('input[type="checkbox"][is-="checkbox"]')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(input.element.checked).toBe(false)
    await input.setValue(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['yes']])
    await wrapper.setProps({ modelValue: 'yes', disabled: true })
    expect(input.element.checked).toBe(true)
    expect(input.element.disabled).toBe(true)
  } finally { wrapper.unmount() }
})

it('uses the boxed label for selects and preserves floating mode', async () => {
  const wrapper = mount(WebTui.components.Select, {
    props: { id: 'country', label: 'País', options: [{ label: 'Paraguay', value: 'PY' }] }
  })
  try {
    const box = wrapper.get('[box-="round"]')
    expect(box.get('label').attributes('for')).toBe('country')
    expect(box.get('select').attributes('id')).toBe('country')
    await box.get('select').setValue('PY')
    expect(wrapper.emitted('update:modelValue')).toEqual([['PY']])
    await wrapper.setProps({ floating: true })
    expect(wrapper.find('[box-="round"]').exists()).toBe(false)
    expect(wrapper.get('.wt-floating-label').text()).toBe('País')
  } finally { wrapper.unmount() }
})

it('places the label on the WebTUI box and preserves its relationship with the input', async () => {
  const wrapper = mount(WebTui.components.Input, {
    props: { id: 'username', label: 'Username', placeholder: 'johndoe123', error: 'Usuario incorrecto' }
  })
  try {
    const box = wrapper.get('[box-="round"][shear-="top"]')
    expect(box.get('label').attributes('for')).toBe('username')
    expect(box.get('input').attributes('id')).toBe('username')
    expect(box.get('input').attributes('aria-describedby')).toContain(wrapper.get('[role="alert"]').attributes('id'))
    expect(box.attributes('data-invalid')).toBe('true')
    await box.get('input').setValue('ana')
    expect(wrapper.emitted('update:modelValue')).toEqual([['ana']])
    await wrapper.setProps({ floating: true })
    expect(wrapper.find('[box-="round"]').exists()).toBe(false)
    expect(wrapper.get('.wt-floating-label').text()).toBe('Username')
  } finally { wrapper.unmount() }
})
