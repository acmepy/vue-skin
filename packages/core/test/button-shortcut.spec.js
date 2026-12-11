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
async function press(target, key = 'F1', modifiers = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers })
  target.dispatchEvent(event)
  await nextTick()
  return event
}

it.each(adapters)('$name button shortcut uses click and respects state, editing, visibility and cleanup', async adapter => {
  const click = vi.fn()
  const wrapper = mount(adapter.components.Button, {
    ...options(adapter), props: { shortcut: 'F1', onClick: click }, slots: { default: 'Ayuda' }
  })
  const input = document.createElement('input')
  document.body.append(input)
  try {
    const button = wrapper.get('button')
    expect((await press(document.body)).defaultPrevented).toBe(true)
    expect(click).toHaveBeenCalledTimes(1)
    expect(click.mock.calls[0][0].target).toBe(button.element)
    await press(document.body, 'F1', { repeat: true })
    input.focus()
    await press(input)
    expect(click).toHaveBeenCalledTimes(1)
    for (const flag of ['disabled', 'loading']) {
      await wrapper.setProps({ [flag]: true })
      await press(document.body)
      expect(click).toHaveBeenCalledTimes(1)
      await wrapper.setProps({ [flag]: false })
    }
    button.element.style.display = 'none'
    await press(document.body)
    button.element.style.display = ''
    button.element.hidden = true
    await press(document.body)
    button.element.hidden = false
    expect(click).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ shortcut: 'Ctrl+S' })
    await press(document.body)
    expect(click).toHaveBeenCalledTimes(1)
    await press(document.body, 's', { ctrlKey: true })
    expect(click).toHaveBeenCalledTimes(2)
    await wrapper.setProps({ shortcut: false })
    await press(document.body, 's', { ctrlKey: true })
    expect(click).toHaveBeenCalledTimes(2)
    await wrapper.setProps({ shortcut: 'F1' })
  } finally { wrapper.unmount(); input.remove() }
  await press(document.body)
  expect(click).toHaveBeenCalledTimes(2)
})

it.each(adapters)('$name modal button shortcut blocks the background button with the same key', async adapter => {
  const opened = ref(true)
  const background = vi.fn()
  const foreground = vi.fn()
  const wrapper = mount({ render: () => h('div', [
    h(adapter.components.Button, { shortcut: 'F1', onClick: background }),
    opened.value ? h('div', { role: 'dialog', 'aria-modal': 'true' }, [
      h(adapter.components.Button, { shortcut: 'F1', onClick: foreground })
    ]) : null
  ]) }, options(adapter))
  try {
    await press(wrapper.get('[role="dialog"]').element)
    expect(foreground).toHaveBeenCalledTimes(1)
    expect(background).not.toHaveBeenCalled()
    opened.value = false
    await nextTick()
    await press(document.body)
    expect(background).toHaveBeenCalledTimes(1)
    expect(foreground).toHaveBeenCalledTimes(1)
  } finally { wrapper.unmount() }
})

it.each(adapters)('$name submit shortcut follows native form behavior and disabled fieldsets', async adapter => {
  const submit = vi.fn(event => event.preventDefault())
  const wrapper = mount({ render: () => h('form', { onSubmit: submit }, [
    h('fieldset', [h(adapter.components.Button, { type: 'submit', shortcut: 'Ctrl+S' }, () => 'Guardar')])
  ]) }, options(adapter))
  try {
    await press(document.body, 's', { ctrlKey: true })
    expect(submit).toHaveBeenCalledTimes(1)
    wrapper.get('fieldset').element.disabled = true
    await press(document.body, 's', { ctrlKey: true })
    expect(submit).toHaveBeenCalledTimes(1)
  } finally { wrapper.unmount() }
})
