import { h, nextTick } from 'vue'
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
async function press(target, key = 'F2', modifiers = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...modifiers })
  target.dispatchEvent(event)
  await nextTick()
  return event
}

it.each(adapters)('$name link shortcut uses click and respects disabled, visibility and cleanup', async adapter => {
  const click = vi.fn()
  const wrapper = mount(adapter.components.Link, {
    ...options(adapter), props: { shortcut: 'F2', href: '#ayuda', onClick: click }, slots: { default: 'Ayuda' }
  })
  try {
    const link = wrapper.get('a')
    expect((await press(document.body)).defaultPrevented).toBe(true)
    expect(click).toHaveBeenCalledTimes(1)
    expect(click.mock.calls[0][0].target).toBe(link.element)
    await press(document.body, 'F2', { repeat: true })
    expect(click).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ disabled: true })
    await press(document.body)
    expect(click).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ disabled: false })
    link.element.style.display = 'none'
    await press(document.body)
    expect(click).toHaveBeenCalledTimes(1)
    link.element.style.display = ''
    link.element.hidden = true
    await press(document.body)
    expect(click).toHaveBeenCalledTimes(1)
    link.element.hidden = false
    await wrapper.setProps({ shortcut: 'Ctrl+S' })
    await press(document.body)
    expect(click).toHaveBeenCalledTimes(1)
    await press(document.body, 's', { ctrlKey: true })
    expect(click).toHaveBeenCalledTimes(2)
    await wrapper.setProps({ shortcut: false })
    await press(document.body, 's', { ctrlKey: true })
    expect(click).toHaveBeenCalledTimes(2)
    await wrapper.setProps({ shortcut: 'F2' })
  } finally { wrapper.unmount() }
  await press(document.body)
  expect(click).toHaveBeenCalledTimes(2)
})
