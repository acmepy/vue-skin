import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Bootstrap from '../../bootstrap/src/index.js'
import Basecoat from '../../basecoat/src/index.js'
import Konsta from '../../konsta/src/index.js'
import Slate from '../../slate/src/index.js'
import Terminal from '../../terminal/src/index.js'
import WebTui from '../../webtui/src/index.js'

const adapters = [Bootstrap, Basecoat, Konsta, Slate, Terminal, WebTui]
const data = [
  { label: 'Asunción', value: 'ASU' },
  { label: 'Deshabilitado', value: 'NA', disabled: true },
  { label: 'Encarnación', value: 'ENC', region: 'Sur' }
]
const wrappers = []

function render(component, props) {
  const wrapper = mount(component, { attachTo: document.body, props })
  wrappers.push(wrapper)
  return wrapper
}

afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount())
  vi.unstubAllGlobals()
})

describe.each(adapters)('$name UiInputLookup', ({ components: { InputLookup } }) => {
  it('opens from the input, skips disabled values and restores focus after selection', async () => {
    const wrapper = render(InputLookup, { label: 'Ciudad', modelValue: 'ASU', values: { data, title: 'Elegir ciudad' } })
    const input = wrapper.get('input')
    const description = wrapper.get('input[aria-label="Descripción"]')
    expect(description.element.disabled).toBe(true)
    expect(description.element.value).toBe('Asunción')
    expect(wrapper.get('.ui-input-lookup-fields').element.style.getPropertyValue('--ui-input-lookup-code-width')).toBe('20%')
    expect(input.element.parentElement).toBe(description.element.parentElement)
    expect(input.element.parentElement.classList).toContain('input-group')
    input.element.focus()
    expect(input.attributes('aria-keyshortcuts')).toBe('Alt+ArrowDown')
    await input.trigger('keydown', { key: 'ArrowDown', altKey: true })
    const dialog = wrapper.get('.ui-input-values-modal')
    expect(dialog.get('h2').text()).toBe('Elegir ciudad')
    expect(dialog.findAll('.ui-input-values-header span').map(heading => heading.text())).toEqual(['Descripción', 'Clave'])
    const filter = dialog.get('[aria-label="Filtrar valores"]')
    await vi.waitFor(() => expect(document.activeElement).toBe(filter.element))
    await dialog.trigger('pointerdown')
    await dialog.trigger('mousedown')
    await dialog.trigger('click')
    expect(wrapper.find('.ui-input-values-modal').exists()).toBe(true)
    expect(document.activeElement).toBe(filter.element)
    const [firstOption, disabled, lastOption] = dialog.findAll('li button')
    expect(disabled.element.disabled).toBe(true)
    await filter.trigger('keydown', { key: 'ArrowDown' })
    await firstOption.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(lastOption.element)
    filter.element.focus()
    await filter.setValue('  CION ')
    const [first, last] = dialog.findAll('li button')
    expect([first, last].map(button => button.get('.ui-input-values-label').text())).toEqual(['Asunción', 'Encarnación'])
    expect([first, last].map(button => button.get('.ui-input-values-key').text())).toEqual(['ASU', 'ENC'])
    const searchButton = dialog.get('button[aria-label="Buscar"]')
    expect(searchButton.attributes('type')).toBe('button')
    expect(searchButton.get('span').classes()).toContain('icon:mdi:magnify')
    await searchButton.trigger('click')
    expect(document.activeElement).toBe(first.element)
    await first.trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(last.element)
    await last.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['ENC']])
    expect(wrapper.emitted('select')).toEqual([[data[2]]])
    await vi.waitFor(() => expect(wrapper.find('.ui-input-values-modal').exists()).toBe(false))
    expect(document.activeElement).toBe(input.element)
    await wrapper.setProps({ modelValue: 'ENC' })
    expect(description.element.value).toBe('Encarnación')
    await wrapper.setProps({ modelValue: 'desconocido' })
    expect(description.element.value).toBe('')
  })
})

it.each([['F9', false], ['*', true], ['*', false]])('opens with key-lov %s (Shift: %s)', async (key, shiftKey) => {
  const wrapper = render(WebTui.components.InputLookup, { keyLov: key, values: { data, shortcut: 'F4' } })
  const input = wrapper.get('input')
  expect(input.attributes('aria-keyshortcuts')).toBe(key)
  await input.trigger('keydown', { key: 'F4' })
  expect(wrapper.find('dialog').exists()).toBe(false)
  await input.trigger('keydown', { key, shiftKey })
  expect(wrapper.find('dialog[open]').exists()).toBe(true)
})

it('fetches on demand, switches from desktop dimensions to fullscreen, and aborts on close', async () => {
  const listeners = new EventTarget()
  const media = { matches: false, addEventListener: listeners.addEventListener.bind(listeners), removeEventListener: listeners.removeEventListener.bind(listeners) }
  vi.stubGlobal('matchMedia', vi.fn(() => media))
  const fetch = vi.fn(() => new Promise(() => {}))
  vi.stubGlobal('fetch', fetch)
  const wrapper = render(WebTui.components.InputLookup, {
    values: { endpoint: '/api/cities', width: 480, height: '22rem', showButton: false, shortcut: 'F4' }
  })
  expect(fetch).not.toHaveBeenCalled()
  expect(wrapper.find('button').exists()).toBe(false)
  const input = wrapper.get('input')
  await input.trigger('keydown', { key: 'ArrowDown', altKey: true })
  expect(fetch).not.toHaveBeenCalled()
  await input.trigger('keydown', { key: 'F4' })
  expect(fetch).toHaveBeenCalledOnce()
  const [url, { signal }] = fetch.mock.calls[0]
  expect(url).toBe('/api/cities')
  const modal = wrapper.get('dialog')
  expect(modal.attributes('size-')).toBe('default')
  expect(modal.attributes('style')).toContain('--ui-values-width: 480px')
  media.matches = true
  listeners.dispatchEvent(new Event('change'))
  await flushPromises()
  expect(modal.attributes('size-')).toBe('full')
  await modal.trigger('cancel')
  expect(signal.aborted).toBe(true)
  expect(wrapper.emitted('select')).toBeUndefined()
})

it('loads remote values, handles failures and offers a fresh request on reopening', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => data })
  vi.stubGlobal('fetch', fetch)
  const wrapper = render(WebTui.components.InputLookup, { values: '/api/cities', modelValue: 'ENC', codeWidth: 140 })
  expect(wrapper.get('.ui-input-lookup-fields').element.style.getPropertyValue('--ui-input-lookup-code-width')).toBe('140px')
  const description = wrapper.get('input[aria-label="Descripción"]')
  expect(description.element.value).toBe('')
  const trigger = wrapper.get('[aria-haspopup="dialog"]')
  await trigger.trigger('click')
  await flushPromises()
  expect(wrapper.get('[role="alert"]').text()).toContain('No se pudo cargar')
  await wrapper.get('dialog').trigger('cancel')
  await flushPromises()
  await trigger.trigger('click')
  await flushPromises()
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(description.element.value).toBe('Encarnación')
  expect(wrapper.findAll('.ui-input-values-key').map(key => key.text())).toEqual(data.map(option => option.value))
  const filter = wrapper.get('[aria-label="Filtrar valores"]')
  await filter.setValue('asu')
  expect(wrapper.findAll('.ui-input-values-label').map(label => label.text())).toEqual(['Asunción'])
  await filter.setValue('sin coincidencias')
  expect(wrapper.get('[role="status"]').text()).toContain('No hay valores que coincidan')
  await filter.setValue('')
  expect(wrapper.findAll('li button')).toHaveLength(data.length)
  expect(fetch).toHaveBeenCalledTimes(2)
})

it('closes the Bootstrap modal on Escape without changing the value', async () => {
  const wrapper = render(Bootstrap.components.InputLookup, { modelValue: 'ASU', values: data })
  await wrapper.get('[aria-haspopup="dialog"]').trigger('click')
  const modal = wrapper.get('.ui-input-values-modal')
  await vi.waitFor(() => expect(modal.attributes('aria-modal')).toBe('true'))
  await modal.trigger('keydown', { key: 'Escape' })
  await vi.waitFor(() => expect(wrapper.find('.ui-input-values-modal').exists()).toBe(false))
  expect(wrapper.get('input').element.value).toBe('ASU')
  expect(wrapper.emitted('update:modelValue')).toBeUndefined()
})

it('exposes validation and validates the selected value through v-model', async () => {
  const validator = vi.fn(value => value === 'ASU' || 'Elige Asunción')
  const wrapper = render(WebTui.components.InputLookup, {
    modelValue: '',
    values: data,
    validator,
    'onUpdate:modelValue': value => wrapper.setProps({ modelValue: value })
  })

  expect(await wrapper.vm.validate()).toBe(false)
  expect(wrapper.get('[role="alert"]').text()).toBe('Elige Asunción')
  await wrapper.get('[aria-haspopup="dialog"]').trigger('click')
  await wrapper.get('.ui-input-values-results li button').trigger('click')
  await flushPromises()
  expect(validator).toHaveBeenLastCalledWith('ASU')
  expect(wrapper.get('input').element.value).toBe('ASU')
  expect(wrapper.get('input[aria-label="Descripción"]').element.value).toBe('Asunción')
  expect(wrapper.find('[role="alert"]').exists()).toBe(false)
})

it('keeps the floating label associated with the editable code inside InputGroup', () => {
  const wrapper = render(Bootstrap.components.InputLookup, { label: 'Ciudad', values: data, floating: true })
  const group = wrapper.get('.input-group')
  const label = group.get('label')
  expect(label.text()).toBe('Ciudad')
  expect(label.attributes('for')).toBe(group.get('.ui-input-lookup-code').attributes('id'))
})
