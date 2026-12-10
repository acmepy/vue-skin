import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { expect, it, vi } from 'vitest'
import { createVueSkin } from '@vue-skin/core'
import Bootstrap from '../src/index.js'
import Basecoat from '../../basecoat/src/index.js'
import Konsta from '../../konsta/src/index.js'
import Slate from '../../slate/src/index.js'
import Terminal from '../../terminal/src/index.js'
import WebTUI from '../../webtui/src/index.js'
import MenuExample from '../../../playground/src/MenuExample.vue'

const save = { id: 'save', label: 'Guardar', shortcut: 'Ctrl+S', icon: 'mdi:check' }
const pdf = { id: 'pdf', label: 'PDF', shortcut: 'F9' }
const items = [
  save,
  { id: 'divider', divider: true },
  { id: 'disabled', label: 'Imprimir', disabled: true, shortcut: 'F8' },
  { id: 'export', label: 'Exportar', children: [pdf] }
]

it.each([Bootstrap, Basecoat, Konsta, Slate, Terminal, WebTUI])('$name opens by the menu shortcut without selecting an action', async adapter => {
  const wrapper = mount(adapter.components.Menu, {
    props: { items, shortcut: 'Ctrl+O' }, attachTo: document.body,
    global: { plugins: [createVueSkin({ adapter, theme: { persist: false } })] }
  })
  const outside = document.createElement('button')
  const input = document.createElement('input')
  const modal = document.createElement('div')
  modal.setAttribute('role', 'dialog')
  modal.setAttribute('aria-modal', 'true')
  document.body.append(outside, input)
  const press = async (target, key = 'o') => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true }))
    await nextTick()
    await nextTick()
  }
  try {
    outside.focus()
    await press(outside)
    expect(wrapper.get('[aria-haspopup="menu"]').attributes('aria-expanded')).toBe('true')
    expect(document.activeElement).toBe(wrapper.get('[data-menu-id="save"]').element)
    expect(wrapper.emitted('select')).toBeUndefined()
    await press(document.activeElement)
    expect(wrapper.findAll('[role="menu"]')).toHaveLength(1)
    await wrapper.get('[data-menu-id="save"]').trigger('keydown', { key: 'Escape' })
    expect(document.activeElement).toBe(wrapper.get('[aria-haspopup="menu"]').element)
    await wrapper.setProps({ disabled: true })
    await press(outside)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    await wrapper.setProps({ disabled: false })
    input.focus()
    await press(input)
    expect(document.activeElement).toBe(input)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    document.body.append(modal)
    await press(outside)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    modal.remove()
    await wrapper.setProps({ shortcut: 'Ctrl+P' })
    outside.focus()
    await press(outside)
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    await press(outside, 'p')
    expect(wrapper.find('[role="menu"]').exists()).toBe(true)
    await wrapper.get('[data-menu-id="save"]').trigger('keydown', { key: 'Escape' })
    await wrapper.setProps({ shortcut: false })
    await press(outside, 'p')
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  } finally {
    wrapper.unmount()
    outside.remove()
    input.remove()
    modal.remove()
  }
})

it('navigates a nested menu with the keyboard and closes one layer on Escape', async () => {
  const wrapper = mount(Bootstrap.components.Menu, { props: { items }, attachTo: document.body })
  try {
    const trigger = wrapper.get('[aria-haspopup="menu"]')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    const first = wrapper.get('[data-menu-id="save"]')
    expect(document.activeElement).toBe(first.element)
    expect(first.get('.icon\\:mdi\\:check').exists()).toBe(true)
    expect(wrapper.findAll('[role="separator"]')).toHaveLength(1)
    await first.trigger('keydown', { key: 'ArrowDown' })
    const branch = wrapper.get('[data-menu-id="export"]')
    expect(document.activeElement).toBe(branch.element)
    await branch.trigger('keydown', { key: 'ArrowRight' })
    const child = wrapper.get('[data-menu-id="pdf"]')
    expect(document.activeElement).toBe(child.element)
    await child.trigger('keydown', { key: 'Escape' })
    expect(wrapper.findAll('[role="menu"]')).toHaveLength(1)
    expect(document.activeElement).toBe(branch.element)
    await branch.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
    expect(document.activeElement).toBe(trigger.element)
  } finally { wrapper.unmount() }
})

it('runs configured shortcuts from the focused menu and skips disabled actions', async () => {
  const wrapper = mount(Bootstrap.components.Menu, { props: { items }, attachTo: document.body })
  try {
    const trigger = wrapper.get('button')
    trigger.element.focus()
    await trigger.trigger('keydown', { key: 'F8' })
    expect(wrapper.emitted('select')).toBeUndefined()
    await trigger.trigger('keydown', { key: 's', ctrlKey: true })
    await trigger.trigger('keydown', { key: 'F9' })
    expect(wrapper.emitted('select')).toEqual([[save], [pdf]])
    expect(wrapper.find('[role="menu"]').exists()).toBe(false)
  } finally { wrapper.unmount() }
})

it.each([Bootstrap, Basecoat, Konsta, Slate, Terminal, WebTUI])('$name opens the CSV dialog by shortcut and click', async adapter => {
  const skin = createVueSkin({ adapter })
  const info = vi.spyOn(skin.dialog, 'info').mockResolvedValue(undefined)
  const wrapper = mount(MenuExample, {
    attachTo: document.body,
    global: { plugins: [skin] }
  })
  try {
    const file = wrapper.get('button')
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }))
    expect(info).toHaveBeenCalledWith('Seleccionaste CSV como formato de exportación.', 'Exportar a CSV')
    await file.trigger('click')
    expect(document.activeElement).toBe(wrapper.get('[data-menu-id="new"]').element)
    await wrapper.get('[data-menu-id="export"]').trigger('click')
    await wrapper.get('[data-menu-id="data"]').trigger('click')
    await wrapper.get('[data-menu-id="csv"]').trigger('click')
    expect(info).toHaveBeenCalledTimes(2)

    await file.trigger('click')
    expect(wrapper.get('ul[role="menu"]').findAll('[role="menuitem"]').map(item => item.element.dataset.menuId))
      .toEqual(['new', 'open', 'recent', 'save', 'save-as', 'duplicate', 'export', 'preview', 'print', 'close'])
    await wrapper.get('[data-menu-id="save-as"]').trigger('click')
    expect(info).toHaveBeenLastCalledWith('Se ejecutó la acción Guardar como.', 'Guardar como…')
    await file.trigger('keydown', { key: 'S', ctrlKey: true, shiftKey: true })
    expect(info).toHaveBeenCalledTimes(4)
    expect(info).toHaveBeenLastCalledWith('Se ejecutó la acción Guardar como.', 'Guardar como…')
    const code = wrapper.get('.ui-input-lookup-code')
    code.element.focus()
    await code.trigger('keydown', { key: 'F9' })
    expect(wrapper.find('.ui-input-values-modal').exists()).toBe(true)
    expect(info).toHaveBeenCalledTimes(4)
    await vi.waitFor(() => expect(document.activeElement).toBe(wrapper.get('[aria-label="Filtrar valores"]').element))
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }))
    expect(info).toHaveBeenCalledTimes(4)
    await wrapper.get('.ui-input-values-modal li button').trigger('click')
    await vi.waitFor(() => expect(wrapper.find('.ui-input-values-modal').exists()).toBe(false))
    expect(document.activeElement).toBe(code.element)
  } finally { wrapper.unmount() }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }))
  expect(info).toHaveBeenCalledTimes(4)
})

it.each([Bootstrap, Basecoat, Konsta, Slate, Terminal, WebTUI])('$name focuses Aceptar in the dialog opened by F9', async adapter => {
  const skin = createVueSkin({ adapter })
  const wrapper = mount({ render: () => [h(MenuExample), h(skin.dialog.Host)] }, {
    attachTo: document.body,
    global: { plugins: [skin] }
  })
  try {
    const file = wrapper.get('.ui-menu-trigger')
    file.element.focus()
    await file.trigger('keydown', { key: 'F9' })
    const dialog = wrapper.getComponent(adapter.components.Dialog)
    const accept = dialog.get('footer button')
    expect(accept.text()).toBe('Aceptar')
    await vi.waitFor(() => expect(document.activeElement).toBe(accept.element))
    await dialog.trigger('pointerdown')
    await dialog.trigger('mousedown')
    await dialog.trigger('click')
    expect(dialog.props('modelValue')).toBe(true)
    await accept.trigger('click')
    await vi.waitFor(() => expect(wrapper.findComponent(adapter.components.Dialog).exists()).toBe(false))
  } finally { wrapper.unmount() }
})
