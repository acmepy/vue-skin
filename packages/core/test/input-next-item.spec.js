import { h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { createVueSkin } from '../src/index.js'
import Bootstrap from '../../bootstrap/src/index.js'
import Basecoat from '../../basecoat/src/index.js'
import Terminal from '../../terminal/src/index.js'
import Konsta from '../../konsta/src/index.js'
import Slate from '../../slate/src/index.js'
import WebTUI from '../../webtui/src/index.js'

const adapters = [Bootstrap, Basecoat, Terminal, Konsta, Slate, WebTUI]
const options = adapter => ({ attachTo: document.body,
  global: { plugins: [createVueSkin({ adapter, theme: { persist: false } })] } })
const flush = () => new Promise(resolve => setTimeout(resolve, 0))
async function press(target, key = 'Enter', modifiers = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers })
  target.dispatchEvent(event)
  await nextTick()
  await flush()
  return event
}

it.each(adapters)('$name advances the focus with the key declared in key-next-item', async adapter => {
  const wrapper = mount({ render: () => h('div', [
    h(adapter.components.Input, { label: 'Uno', keyNextItem: 'Enter' }),
    h(adapter.components.Input, { label: 'Dos', keyNextItem: 'Enter' }),
    h(adapter.components.Input, { label: 'Tres', keyNextItem: 'Enter' }),
    h(adapter.components.Input, { label: 'Sin atajo' })
  ]) }, options(adapter))
  try {
    const [first, second, third, other] = wrapper.findAll('input').map(item => item.element)
    first.focus()
    expect(await press(first)).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(second)
    expect(await press(second)).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(third)
    // No next field: the key is not consumed and native behavior is preserved.
    expect(await press(third)).toHaveProperty('defaultPrevented', false)
    expect(document.activeElement).toBe(third)
    other.focus()
    expect(await press(other)).toHaveProperty('defaultPrevented', false)
    expect(document.activeElement).toBe(other)
  } finally { wrapper.unmount() }
})

it.each(adapters)('$name accepts a custom key, a bare attribute and disables the shortcut', async adapter => {
  const disabled = ref(false)
  const wrapper = mount({ render: () => h('div', [
    h(adapter.components.Input, { label: 'Uno', keyNextItem: 'F4' }),
    h(adapter.components.Input, { label: 'Dos', keyNextItem: true }),
    h(adapter.components.Input, { label: 'Tres', keyNextItem: disabled.value ? false : 'F4' })
  ]) }, options(adapter))
  try {
    const [first, second, third] = wrapper.findAll('input').map(item => item.element)
    first.focus()
    expect(await press(first)).toHaveProperty('defaultPrevented', false)
    expect(document.activeElement).toBe(first)
    expect(await press(first, 'F4')).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(second)
    expect(await press(second)).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(third)
    disabled.value = true
    await nextTick()
    expect(await press(third, 'F4')).toHaveProperty('defaultPrevented', false)
    expect(document.activeElement).toBe(third)
  } finally { wrapper.unmount() }
})

it.each(adapters)('$name validates and skips unavailable fields before advancing', async adapter => {
  const validator = vi.fn(() => false)
  const wrapper = mount({ render: () => h('div', [
    h(adapter.components.Input, { label: 'Uno', keyNextItem: 'Enter', validator }),
    h(adapter.components.Input, { label: 'Deshabilitado', keyNextItem: 'Enter', disabled: true }),
    h(adapter.components.Input, { label: 'Oculto', keyNextItem: 'Enter', style: 'display:none' }),
    h(adapter.components.Input, { label: 'Cuatro', keyNextItem: 'Enter' })
  ]) }, options(adapter))
  try {
    const [first, , , fourth] = wrapper.findAll('input').map(item => item.element)
    first.focus()
    expect(await press(first)).toHaveProperty('defaultPrevented', true)
    expect(validator).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(first)
    expect(wrapper.find('[aria-invalid="true"]').exists()).toBe(true)
    validator.mockReturnValue(true)
    expect(await press(first)).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(fourth)
  } finally { wrapper.unmount() }
})

it.each(adapters)('$name supports key-next-item on InputGroup and InputLookup', async adapter => {
  const wrapper = mount({ render: () => h('div', [
    h(adapter.components.InputGroup, { label: 'Monto', keyNextItem: 'Enter', prefix: '$' }),
    h(adapter.components.InputLookup, { label: 'Ciudad', keyNextItem: 'Enter', values: [{ label: 'Asunción', value: 'ASU' }] })
  ]) }, options(adapter))
  try {
    const [group, lookup] = wrapper.findAll('input:not(:disabled)').map(item => item.element)
    expect(group).toBeTruthy()
    expect(lookup).toBeTruthy()
    group.focus()
    expect(await press(group)).toHaveProperty('defaultPrevented', true)
    expect(document.activeElement).toBe(lookup)
  } finally { wrapper.unmount() }
})
