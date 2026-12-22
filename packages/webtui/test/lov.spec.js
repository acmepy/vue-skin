import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createVueSkin } from '@vue-skin/core'
import WebTui, { Lov } from '../src/index.js'
import Input from '../src/components/Input.vue'
import DataTable from '../src/components/DataTable.vue'

const items = [
  { id: 1, codigo: '001', nombre: 'Empresa Central' },
  { id: 2, codigo: '002', nombre: 'Empresa deshabilitada', disabled: true },
  { id: 3, codigo: '003', nombre: 'Asunción' }
]
const wrappers = []
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()))
function render(props = {}, slots = {}) {
  const wrapper = mount(Lov, { attachTo: document.body, props: { modelValue: true, items, title: 'Empresas', ...props }, slots })
  wrappers.push(wrapper)
  return wrapper
}
describe('WebTUI LOV', () => {
  it('registers UiLov through the WebTUI adapter', () => {
    const wrapper = mount({ template: '<UiLov title="Empresas" />' }, { global: { plugins: [createVueSkin({ adapter: WebTui, theme: { persist: false } })] } })
    wrappers.push(wrapper)
    expect(wrapper.findComponent(Lov).exists()).toBe(true)
  })
  it('renders code and name columns and searches both without accents or case sensitivity', async () => {
    const wrapper = render()
    expect(wrapper.getComponent(Input).props('type')).toBe('search')
    expect(wrapper.getComponent(DataTable).props('filter')).toBe(false)
    expect(wrapper.get('table').attributes('divide-')).toBe('both')
    expect(wrapper.getComponent(DataTable).props('data')[0]).toEqual(items[0])
    expect(wrapper.findAll('th').map(cell => cell.text())).toEqual(['Código', 'Nombre'])
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    await wrapper.get('input').setValue('ASUNCION')
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('003')
    expect(wrapper.emitted('update:query').at(-1)).toEqual(['ASUNCION'])
    await wrapper.get('input').setValue('001')
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.text()).toContain('Empresa Central')
    await wrapper.get('input').setValue('sin resultados')
    expect(wrapper.get('[role="status"]').text()).toBe('No hay coincidencias.')
  })
  it('supports both internal filter positions and a controlled external query', async () => {
    const wrapper = render({ filterPosition: 'bottom' })
    expect(wrapper.get('.wt-lov').attributes('data-filter-position')).toBe('bottom')
    expect(wrapper.findAll('input')).toHaveLength(1)
    await wrapper.setProps({ filterPosition: 'top' })
    expect(wrapper.get('.wt-lov').attributes('data-filter-position')).toBe('top')
    await wrapper.setProps({ filterPosition: 'external', query: '003' })
    expect(wrapper.find('input').exists()).toBe(false)
    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
  })
  it('focuses the filter, skips disabled rows, navigates and selects a whole record', async () => {
    const wrapper = render()
    await flushPromises()
    expect(document.activeElement).toBe(wrapper.get('input').element)
    await wrapper.get('input').trigger('keydown', { key: 'ArrowDown' })
    const buttons = wrapper.findAll('tbody button')
    expect(document.activeElement).toBe(buttons[0].element)
    await buttons[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(buttons[2].element)
    expect(wrapper.findAll('tbody tr')[2].classes()).toContain('is-active')
    await buttons[2].trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(buttons[0].element)
    await buttons[0].trigger('click')
    expect(wrapper.emitted('select')).toEqual([[items[0]]])
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
  })
  it('supports custom field names and selecting from the name cell without auto-closing', async () => {
    const record = { value: 'A', code: '10', label: 'Custom' }
    const wrapper = render({ items: [record], valueKey: 'value', codeKey: 'code', labelKey: 'label', selected: 'A', closeOnSelect: false })
    expect(wrapper.get('tbody button').attributes('aria-current')).toBe('true')
    await wrapper.get('tbody td:last-child').trigger('click')
    expect(wrapper.emitted('select')).toEqual([[record]])
    expect(wrapper.emitted('update:selected')).toEqual([['A']])
    expect(wrapper.get('tbody tr').classes()).toContain('is-selected')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
  it('can display the id as the code through DataTable without hiding the column', () => {
    const wrapper = render({ codeKey: 'id' })
    expect(wrapper.getComponent(DataTable).props('showId')).toBe(true)
    expect(wrapper.findAll('th')).toHaveLength(2)
    expect(wrapper.get('tbody td:first-child button').text()).toContain('1')
  })
  it('marks a clicked record without requiring a controlled selected prop and supports border options', async () => {
    const wrapper = render({ closeOnSelect: false })
    await wrapper.findAll('tbody td:last-child')[2].trigger('click')
    expect(wrapper.findAll('tbody tr')[2].classes()).toContain('is-selected')
    expect(wrapper.findAll('tbody tr')[2].classes()).toContain('is-active')
    expect(wrapper.findAll('tbody button')[2].attributes('aria-current')).toBe('true')
    expect(wrapper.emitted('update:selected')).toEqual([[3]])
    await wrapper.setProps({ selected: 1, verticalBorders: false })
    expect(wrapper.findAll('tbody tr')[0].classes()).toContain('is-selected')
    expect(wrapper.findAll('tbody tr')[2].classes()).not.toContain('is-selected')
    expect(wrapper.get('table').attributes('divide-')).toBe('horizontal')
    await wrapper.setProps({ horizontalBorders: false })
    expect(wrapper.get('table').attributes('divide-')).toBe('none')
  })
  it('cancels with Escape or the footer button even when the header close button is hidden', async () => {
    const wrapper = render({ closable: false })
    expect(wrapper.find('.wt-modal-close').exists()).toBe(false)
    await wrapper.get('input').trigger('keydown', { key: 'Escape' })
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    await wrapper.get('footer button').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(2)
  })
  it('prevents disabled selection and renders empty state', async () => {
    const wrapper = render({ disabled: true })
    expect(wrapper.get('input').element.disabled).toBe(true)
    await wrapper.get('tbody td:last-child').trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    await wrapper.setProps({ items: [] })
    expect(wrapper.get('[role="status"]').text()).toBe('No hay registros disponibles.')
  })
})
