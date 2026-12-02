import { mount, flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import adapter from '../src/index.js'
import { createVueSkin } from '@vue-skin/core'
import { dropdownSuite } from '../../../tests/dropdown/shared.js'
import { readFileSync } from 'node:fs'

dropdownSuite(adapter, 'sl')

describe('Slate popover pilot', () => {
  it('bounds top-layer menus and anchors end-aligned menus without viewport-sized minimum widths', () => {
    const css = readFileSync('packages/slate/src/styles/integration.css', 'utf8')
    const openRule = css.match(/\.sl-dropdown-popover\[popover\]:popover-open\s*\{([^}]+)\}/)[1]
    expect(openRule).toContain('min-width:12rem')
    expect(openRule).toContain('max-width:calc(100vw - 1rem)')
    expect(openRule).toContain('overflow:auto')
    expect(css).toMatch(/\.sl-dropdown\s*\{\s*anchor-scope: --sl-dropdown-anchor;/)
    expect(css).toMatch(/\[data-align=end\] > \.sl-dropdown-popover\[popover\]:popover-open\s*\{ left: auto; right: anchor\(end\);/)
  })

  it('exposes popover="manual" and calls showPopover when opened in supported environments', async () => {
    const showPopover = vi.fn()
    const hidePopover = vi.fn()
    HTMLElement.prototype.showPopover = showPopover
    HTMLElement.prototype.hidePopover = hidePopover
    try {
      const skin = createVueSkin({ adapter, theme: { persist: false } })
      const wrapper = mount(adapter.components.Dropdown, {
        props: { label: 'Opciones', items: [{ label: 'Uno', value: 1 }] },
        global: { plugins: [skin] }
      })
      const button = wrapper.get('button')
      await button.trigger('click')
      await flushPromises()
      const popover = wrapper.get('.sl-dropdown-popover')
      expect(popover.attributes('popover')).toBe('manual')
      expect(showPopover).toHaveBeenCalled()

      await button.trigger('click')
      await flushPromises()
      expect(hidePopover).toHaveBeenCalled()
      wrapper.unmount()
    } finally {
      delete HTMLElement.prototype.showPopover
      delete HTMLElement.prototype.hidePopover
    }
  })
})
