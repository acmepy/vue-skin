import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { afterEach, describe, expect, it } from 'vitest'
import WebTui from '../src/index.js'

const require = createRequire(import.meta.url)
const css = readFileSync(require.resolve('../src/styles/integration.css'), 'utf8')
const wrappers = []
afterEach(() => wrappers.splice(0).forEach(wrapper => wrapper.unmount()))

describe('WebTUI lookup trigger separators', () => {
  it('renders the trigger inside the boxed group and separates it with logical borders', () => {
    const wrapper = mount(WebTui.components.InputLookup, {
      props: { label: 'Código de ciudad', modelValue: '', values: [{ label: 'Asunción', value: 'ASU' }] }
    })
    wrappers.push(wrapper)
    expect(wrapper.get('.wt-input-box .wt-input-group > button.ui-input-lookup-trigger').exists()).toBe(true)

    const stylesheet = document.createElement('style')
    stylesheet.textContent = css.split('\n').filter(line => line.includes('ui-input-lookup-trigger')).join('\n')
    document.head.append(stylesheet)
    try {
      const rules = Object.fromEntries([...stylesheet.sheet.cssRules].map(rule => [rule.selectorText, rule.style]))
      expect(rules['.wt-field .wt-input-box .wt-input-group > button.ui-input-lookup-trigger'].getPropertyValue('border-inline')).toBe('1px solid var(--border)')
      expect(rules['.wt-field .wt-input-box:focus-within .wt-input-group > button.ui-input-lookup-trigger'].getPropertyValue('border-inline-color')).toBe('var(--ring)')
    } finally { stylesheet.remove() }
  })
})
