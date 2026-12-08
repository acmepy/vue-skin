import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Bootstrap from '../src/index.js'
import { createVueSkin } from '@vue-skin/core'

it('renders nested branches, optional icons and selectable leaves as a horizontal menu', async () => {
  const leaf = { id: 'order', label: 'Pedidos', href: '#orders', icon: 'mdi:pencil' }
  const items = [
    { id: 'sales', label: 'Ventas', expanded: true, children: [leaf, { id: 'sales-divider', divider: true }, { id: 'disabled', label: 'Bloqueado', disabled: true }] },
    { id: 'root-divider', divider: true }
  ]
  const wrapper = mount({ template: '<UiTreeView :items="items" orientation="horizontal" />', setup: () => ({ items }) }, {
    attachTo: document.body,
    global: { plugins: [createVueSkin({ adapter: Bootstrap, theme: { persist: false } })] }
  })
  try {
    const tree = wrapper.getComponent(Bootstrap.components.TreeView)
    expect(tree.get('nav').attributes('data-orientation')).toBe('horizontal')
    expect(tree.get('details').element.open).toBe(true)
    expect(tree.get('details').attributes('name')).toBeTruthy()
    const dividers = tree.findAll('[role="separator"]')
    expect(dividers).toHaveLength(2)
    expect(dividers.every(divider => !divider.find('button, a, summary').exists())).toBe(true)
    expect(tree.get('summary').find('.ui-tree-view-icon').exists()).toBe(false)
    const icon = tree.get('a .ui-tree-view-icon')
    expect(icon.classes()).toContain('icon:mdi:pencil')
    expect(icon.element.style.width).toBe('1em')
    expect(tree.get('button').element.disabled).toBe(true)
    await tree.get('a').trigger('click')
    expect(tree.emitted('update:modelValue')).toEqual([['order']])
    expect(tree.emitted('select')).toEqual([[leaf]])
    await tree.get('a').trigger('keydown', { key: 'Escape' })
    expect(tree.get('details').element.open).toBe(false)
    expect(document.activeElement).toBe(tree.get('summary').element)
  } finally { wrapper.unmount() }
})

it('allows explicitly enabling or disabling exclusive expansion', async () => {
  const items = ['A', 'B'].map(id => ({ id, label: id, children: [{ id: id + '1', label: 'Hoja' }] }))
  const wrapper = mount(Bootstrap.components.TreeView, { props: { items } })
  try {
    expect(wrapper.findAll('details[name]')).toHaveLength(0)
    await wrapper.setProps({ singleExpand: true })
    const [first, second] = wrapper.findAll('details')
    expect(first.attributes('name')).toBeTruthy()
    expect(second.attributes('name')).toBe(first.attributes('name'))
    await wrapper.setProps({ orientation: 'horizontal', singleExpand: false })
    expect(wrapper.findAll('details[name]')).toHaveLength(0)
  } finally { wrapper.unmount() }
})
