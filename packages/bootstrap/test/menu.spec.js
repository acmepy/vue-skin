import { mount } from '@vue/test-utils'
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
  } finally { wrapper.unmount() }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }))
  expect(info).toHaveBeenCalledTimes(4)
})
