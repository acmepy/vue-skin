import { mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { expect, it, vi } from 'vitest'
import { provideKeyboardContext, useKeyboardShortcut } from '../src/index.js'

const dispatch = (element, options = {}) => element.dispatchEvent(new KeyboardEvent('keydown', {
  key: 'F9', bubbles: true, cancelable: true, ...options
}))

function action(run, key = 'F9') {
  return defineComponent({
    setup() {
      const element = ref()
      useKeyboardShortcut({ key, element, run })
      return () => h('button', { ref: element })
    }
  })
}

function scope(type, children, tag = 'section') {
  return defineComponent({
    setup() {
      const element = ref()
      provideKeyboardContext(type, element)
      return () => h(tag, { ref: element, open: tag === 'dialog' || undefined }, children.map(child => h(child)))
    }
  })
}

it('uses the most specific context and handles a tie only once', () => {
  const application = vi.fn()
  const screen = vi.fn()
  const modal = vi.fn()
  const selector = vi.fn()
  const duplicate = vi.fn()
  const Screen = scope('screen', [action(screen), action(duplicate)])
  const App = scope('application', [action(application), Screen])
  const wrapper = mount(App, { attachTo: document.body })
  try {
    dispatch(wrapper.element)
    dispatch(wrapper.get('section > section').element)
    expect(application).toHaveBeenCalledOnce()
    expect(screen).toHaveBeenCalledOnce()
    expect(duplicate).not.toHaveBeenCalled()
  } finally { wrapper.unmount() }

  const Selector = scope('selector', [action(selector)])
  const Dialog = scope('modal', [action(modal), Selector], 'dialog')
  const dialog = mount(Dialog, { attachTo: document.body })
  try {
    dispatch(dialog.element)
    dispatch(dialog.get('section').element)
    expect(modal).toHaveBeenCalledOnce()
    expect(selector).toHaveBeenCalledOnce()
  } finally { dialog.unmount() }
})

it('respects controls that consumed the key and blocks repeated pending operations', async () => {
  let finish
  const pending = new Promise(resolve => { finish = resolve })
  const run = vi.fn().mockReturnValueOnce(pending)
  const wrapper = mount(action(run, 'Shift+Control+S'), { attachTo: document.body })
  const button = wrapper.element
  const keys = { key: 'S', ctrlKey: true, shiftKey: true }
  try {
    button.addEventListener('keydown', event => event.preventDefault(), { once: true })
    dispatch(button, keys)
    dispatch(button, { ...keys, isComposing: true })
    expect(run).not.toHaveBeenCalled()
    dispatch(button, keys)
    dispatch(button, keys)
    expect(run).toHaveBeenCalledOnce()
    finish()
    await pending
    dispatch(button, { ...keys, repeat: true })
    expect(run).toHaveBeenCalledOnce()
    dispatch(button, keys)
    expect(run).toHaveBeenCalledTimes(2)
  } finally { wrapper.unmount() }
})
