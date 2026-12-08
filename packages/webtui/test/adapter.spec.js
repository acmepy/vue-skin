import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, it, vi } from 'vitest'
import { createVueSkin } from '@vue-skin/core'
import App from '../../../playground/src/App.vue'
import WebTui from '../src/index.js'
import { adapterSuite } from '../../../tests/adapters/shared.js'

adapterSuite(WebTui, 'wt')

it('uses the official default spinner in the blocking preloader', async () => {
  const cssPath = createRequire(import.meta.url).resolve('../src/styles/webtui.css')
  expect(readFileSync(cssPath, 'utf8')).toContain(':where([data-ui-webtui]) [is-=spinner]{')
  const wrapper = mount(WebTui.components.Dialog, {
    attachTo: document.body,
    props: { modelValue: true, type: 'preloader', title: 'Procesando', message: 'Un momento' }
  })
  try {
    const loader = wrapper.get('.wt-loader')
    expect([...loader.element.children].map(element => element.tagName)).toEqual(['STRONG', 'SPAN', 'P'])
    const spinner = loader.get('[role="status"]')
    expect(spinner.text()).toContain('Cargando')
    const glyph = spinner.get('[is-="spinner"]')
    expect(glyph.attributes('variant-')).toBeUndefined()
    expect(glyph.attributes()).toMatchObject({ 'data-size': 'lg', 'aria-hidden': 'true' })
    expect(wrapper.find('button[aria-label="Cerrar"]').exists()).toBe(false)
    await wrapper.get('dialog').trigger('cancel')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.setProps({ title: undefined, message: undefined })
    const compactLoader = wrapper.get('dialog.wt-preloader-compact .wt-loader')
    expect([...compactLoader.element.children].map(element => element.tagName)).toEqual(['SPAN'])
    expect(compactLoader.get('[role="status"] [is-="spinner"]').attributes('variant-')).toBeUndefined()
  } finally { wrapper.unmount() }
})

it('closes the playground preloader after five seconds and restores focus', async () => {
  const url = window.location.href
  window.history.replaceState({}, '', '?section=dialog')
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  const skin = createVueSkin({ adapter: WebTui, theme: { persist: false } })
  const wrapper = mount(App, {
    attachTo: document.body,
    global: { plugins: [skin], provide: { playgroundAdapter: 'webtui' }, stubs: { UiChart: true } }
  })
  try {
    const trigger = wrapper.findAll('main button').find(button => button.text() === 'Preloader')
    trigger.element.focus()
    await trigger.trigger('click')
    const dialog = wrapper.get('dialog[open]')
    expect(dialog.get('.wt-loader strong').text()).toBe('Procesando cambios')
    expect(dialog.get('.wt-loader p').text()).toBe('Espera un momento…')
    expect(dialog.get('[is-="spinner"]').attributes('variant-')).toBeUndefined()
    await dialog.trigger('cancel')
    await dialog.trigger('pointerdown')
    await dialog.trigger('click')
    await vi.advanceTimersByTimeAsync(4999)
    expect(wrapper.find('dialog[open]').exists()).toBe(true)
    expect(wrapper.find('main .example-result').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(wrapper.find('dialog[open]').exists()).toBe(false)
    expect(wrapper.find('.wt-loader').exists()).toBe(false)
    expect(wrapper.get('main .example-result').text()).toBe('Proceso finalizado')
    expect(document.activeElement).toBe(trigger.element)
  } finally {
    wrapper.unmount()
    vi.useRealTimers()
    window.history.replaceState({}, '', url)
  }
})

it.each(['alert', 'error'])('aligns the close button with the title in a %s dialog', async type => {
  const style = document.createElement('style')
  style.textContent = readFileSync(createRequire(import.meta.url).resolve('../src/styles/integration.css'), 'utf8')
  document.head.append(style)
  const wrapper = mount(WebTui.components.Dialog, {
    attachTo: document.body,
    props: { modelValue: true, type, title: 'Mensaje' }
  })
  try {
    const header = wrapper.get('.wt-modal-header')
    const close = header.get('button[aria-label="Cerrar"]')
    expect(header.get('h2').text()).toBe('Mensaje')
    expect(getComputedStyle(header.element).alignItems).toBe('center')
    expect(header.attributes('data-tone')).toBe(type === 'error' ? 'danger' : undefined)
    await close.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  } finally {
    wrapper.unmount()
    style.remove()
  }
})

it('uses compact, start-aligned rows in WebTUI submenus', async () => {
  const style = document.createElement('style')
  style.textContent = readFileSync(createRequire(import.meta.url).resolve('../src/styles/integration.css'), 'utf8')
  document.head.append(style)
  const wrapper = mount(WebTui.components.Menu, {
    attachTo: document.body,
    props: { items: [{ id: 'zoom', label: 'Zoom', children: [{ id: 'zoom-in', label: 'Acercar' }] }] }
  })
  try {
    await wrapper.get('button').trigger('click')
    await wrapper.get('[data-menu-id="zoom"]').trigger('click')
    const item = getComputedStyle(wrapper.get('.ui-menu-submenu [role="menuitem"]').element)
    expect(item.minHeight).toBe('1.5rem')
    expect(item.paddingBlock).toBe('.1rem')
    expect(item.justifyContent).toBe('flex-start')
  } finally {
    wrapper.unmount()
    style.remove()
  }
})

it('preserves the WebTUI divider modes for striped tables', async () => {
  const wrapper = mount(WebTui.components.DataTable, {
    props: { data: [{ name: 'Ana' }, { name: 'Luis' }], striped: true }
  })
  try {
    const table = wrapper.get('table')
    expect(table.classes()).toContain('wt-table-striped')
    expect(table.attributes('divide-')).toBe('horizontal')
    await wrapper.setProps({ verticalBorders: true })
    expect(table.attributes('divide-')).toBe('both')
    await wrapper.setProps({ horizontalBorders: false })
    expect(table.attributes('divide-')).toBe('vertical')
    await wrapper.setProps({ verticalBorders: false })
    expect(table.attributes('divide-')).toBe('none')
  } finally { wrapper.unmount() }
})

it('uses regular row action buttons and keeps the explicit compact size', async () => {
  const items = [
    { label: 'Editar', icon: 'mdi:pencil' },
    { label: 'Detalle', icon: 'mdi:eye', link: '#detalle' }
  ]
  const wrapper = mount(WebTui.components.DataTableColumnButton, { props: { items } })
  try {
    const group = wrapper.getComponent(WebTui.components.ButtonGroup)
    expect(group.attributes('aria-label')).toBe('Acciones de fila')
    expect(group.props('size')).toBeUndefined()
    expect(group.get('button').attributes('data-size')).toBeUndefined()
    expect(group.get('a').attributes('data-size')).toBeUndefined()
    expect(group.get('button span').element.style.width).toBe('1.25em')
    await group.get('button').trigger('click')
    expect(wrapper.emitted('select')).toEqual([[items[0]]])
    await wrapper.setProps({ size: 'sm' })
    expect(group.props('size')).toBe('sm')
    expect(group.get('button').attributes('data-size')).toBe('sm')
    expect(group.get('a').attributes('data-size')).toBe('sm')
  } finally { wrapper.unmount() }
})

it('stretches buttons inside InputGroup and keeps standalone button sizes', () => {
  const cssPath = createRequire(import.meta.url).resolve('@vue-skin/core/input-group.css')
  const style = document.createElement('style')
  style.textContent = '.button[size-="small"] { height: 1rem; align-self: center; }\n' + readFileSync(cssPath, 'utf8')
  document.head.append(style)
  const wrapper = mount({
    components: { InputGroup: WebTui.components.InputGroup, Button: WebTui.components.Button },
    template: '<InputGroup><template #suffix><Button size="sm">Buscar</Button></template></InputGroup><Button size="sm" data-test="standalone">Acción</Button>'
  }, { attachTo: document.body })
  try {
    const grouped = wrapper.get('.ui-input-group button')
    const standalone = wrapper.get('[data-test="standalone"]')
    expect(getComputedStyle(grouped.element).height).toBe('auto')
    expect(getComputedStyle(grouped.element).alignSelf).toBe('stretch')
    expect(getComputedStyle(standalone.element).height).toBe('1rem')
  } finally {
    wrapper.unmount()
    style.remove()
  }
})

it('keeps a boxed input group aligned without separate addon or button surfaces', () => {
  const require = createRequire(import.meta.url)
  const style = document.createElement('style')
  style.textContent = ['../../../playground/src/framework-demo.css', '../src/styles/integration.css']
    .map(file => readFileSync(require.resolve(file), 'utf8')).join('\n')
  document.head.append(style)
  const wrapper = mount({
    components: { InputGroup: WebTui.components.InputGroup, Button: WebTui.components.Button },
    template: `<InputGroup label="Sitio web" suffix=".com">
      <template #prefix><span class="input-group-text"><span aria-hidden="true">🌐</span></span></template>
      <template #suffix><Button variant="outline-secondary">Buscar</Button></template>
    </InputGroup>`
  }, { attachTo: document.body })
  try {
    const row = wrapper.get('[box-="round"] .wt-input-group')
    expect(getComputedStyle(row.element).alignItems).toBe('stretch')
    for (const addon of row.findAll('.input-group-text, .wt-input-addon, button')) {
      const computed = getComputedStyle(addon.element)
      expect(computed.alignSelf).toBe('stretch')
      expect(computed.minHeight).toBe('0')
      expect(computed.backgroundColor).toBe('rgba(0, 0, 0, 0)')
      expect(computed.borderTopStyle).toBe('')
    }
  } finally {
    wrapper.unmount()
    style.remove()
  }
})

it('ships the scoped WebTUI indicators for unchecked and checked radio buttons', () => {
  const cssPath = createRequire(import.meta.url).resolve('../src/styles/webtui.css')
  const webtuiCss = readFileSync(cssPath, 'utf8')
  expect(webtuiCss).toMatch(/:where\(\[data-ui-webtui\]\) input\[type=radio\]\{[^}]*--placeholder-content:\s*"\( \)"/)
  expect(webtuiCss).toMatch(/:where\(\[data-ui-webtui\]\) input\[type=radio\]:checked:after/)
})

it('maps button sizing, loading and pill badges to WebTUI components and attributes', async () => {
  const button = mount(WebTui.components.Button, { props: { size: 'sm', variant: 'outline-primary', loading: true } })
  const badge = mount(WebTui.components.Badge, { props: { variant: 'success', pill: true } })
  try {
    expect(button.attributes()).toMatchObject({ 'is-': 'button', 'size-': 'small', 'box-': 'square', 'aria-busy': 'true' })
    expect(button.element.disabled).toBe(true)
    const spinner = button.getComponent(WebTui.components.Spinner)
    expect(spinner.props('size')).toBe('sm')
    expect(spinner.attributes('aria-hidden')).toBe('true')
    expect(spinner.get('[is-="spinner"]').attributes('variant-')).toBeUndefined()
    await button.setProps({ loading: false })
    expect(button.findComponent(WebTui.components.Spinner).exists()).toBe(false)
    expect(button.element.disabled).toBe(false)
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

it('uses the same boxed input and floating label inside InputGroup', async () => {
  const wrapper = mount(WebTui.components.InputGroup, {
    attachTo: document.body,
    props: { id: 'lookup', label: 'Buscar', floating: true, error: 'Código inválido' },
    slots: { suffix: '<button type="button">Elegir</button>' }
  })
  try {
    expect(wrapper.getComponent(WebTui.components.Input).props('floating')).toBe(true)
    const box = wrapper.get('.wt-input-box-floating[box-="round"][shear-="top"]')
    const row = box.get('.wt-input-group')
    const input = row.get('input')
    expect(row.get('button').text()).toBe('Elegir')
    input.element.focus()
    expect(document.activeElement).toBe(input.element)
    expect(box.get('.wt-input-legend').attributes('for')).toBe(input.element.id)
    expect(box.attributes('data-invalid')).toBe('true')
    await wrapper.setProps({ floating: false })
    expect(wrapper.get('.wt-input-box[box-="round"] .wt-input-group input').element).toBe(input.element)
    expect(wrapper.find('.wt-input-box-floating').exists()).toBe(false)
  } finally { wrapper.unmount() }
})

it('places the label on the WebTUI box and preserves its relationship with the input', async () => {
  const wrapper = mount(WebTui.components.Input, {
    attachTo: document.body,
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
    const input = box.get('input').element
    await wrapper.setProps({ floating: true })
    const floatingBox = wrapper.get('.wt-input-box-floating[box-="round"][shear-="top"]')
    expect(floatingBox.get('input').element).toBe(input)
    input.focus()
    expect(document.activeElement).toBe(input)
    expect(floatingBox.get('.wt-input-legend[is-="badge"]').text()).toBe('Username')
    expect(floatingBox.get('label').attributes('for')).toBe(input.id)
    expect(floatingBox.attributes('data-invalid')).toBe('true')
    input.blur()
    expect(wrapper.find('.wt-input-box-floating[box-="round"]').exists()).toBe(true)
  } finally { wrapper.unmount() }
})
