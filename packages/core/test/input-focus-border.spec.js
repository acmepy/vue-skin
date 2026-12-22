import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import Terminal from '../../terminal/src/index.js'
import WebTui from '../../webtui/src/index.js'

let wrapper, stylesheet
afterEach(() => { wrapper?.unmount(); stylesheet?.remove() })

for (const adapter of [Terminal, WebTui]) {
  describe(adapter.name + ' field focus border', () => {
    for (const name of ['Input', 'InputGroup', 'InputLookup']) {
      it(name + ' changes border color without adding thickness on focus', async () => {
        stylesheet = document.createElement('style')
        // jsdom caches computed styles across focus changes; materialize that
        // pseudo-class as an attribute to exercise the same cascade reliably.
        stylesheet.textContent = readFileSync(`packages/${adapter.name}/src/styles/integration.css`, 'utf8')
          .replace(/:focus(?![-\w])/g, '[data-test-focus]')
          .replaceAll('var(--ring)', '#0088ff').replaceAll('var(--border)', '#444444')
        document.head.append(stylesheet)
        wrapper = mount(adapter.components[name], { attachTo: document.body, props: { label: 'Nombre', labelPosition: 'inline', modelValue: '' } })
        const input = wrapper.get('input').element
        const before = getComputedStyle(input)
        const width = before.borderTopWidth
        const color = before.borderTopColor
        input.focus()
        input.setAttribute('data-test-focus', '')
        const focused = getComputedStyle(input)
        expect(focused.borderTopWidth).toBe(width)
        expect(focused.borderTopColor).not.toBe(color)
        expect(focused.outline).toBe('none')
        expect(focused.boxShadow).toBe('none')
        input.blur()
        input.removeAttribute('data-test-focus')
        expect(getComputedStyle(input).borderTopWidth).toBe(width)
        expect(getComputedStyle(input).borderTopColor).toBe(color)
      })
    }
  })
}
