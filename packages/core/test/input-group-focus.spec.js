import { mount } from '@vue/test-utils'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import Bootstrap from '../../bootstrap/src/index.js'
import Basecoat from '../../basecoat/src/index.js'
import Terminal from '../../terminal/src/index.js'
import WebTui from '../../webtui/src/index.js'
import bootstrapFieldSource from '../../bootstrap/src/components/FormField.vue?raw'
const require = createRequire(import.meta.url)
const basecoatCss = readFileSync(require.resolve('../../basecoat/src/styles/integration.css'), 'utf8')
const terminalCss = readFileSync(require.resolve('../../terminal/src/styles/integration.css'), 'utf8')
const webtuiCss = readFileSync(require.resolve('../../webtui/src/styles/integration.css'), 'utf8')

// jsdom cannot parse the whole integration.css (modern syntax), so inject only the inline group rules.
const inlineGroupRules = css => css.split('\n').filter(line => line.includes('field-inline')).join('\n')
const styles = {
  bootstrap: bootstrapFieldSource.match(/<style>([\s\S]*?)<\/style>/)[1],
  terminal: inlineGroupRules(terminalCss),
  webtui: inlineGroupRules(webtuiCss)
}
const focusColor = { bootstrap: 'var(--bs-primary)', terminal: 'var(--ring)', webtui: 'var(--ring)' }
const addonClass = { bootstrap: 'input-group-text', basecoat: 'bc-input-addon', terminal: 'tc-input-addon', webtui: 'wt-input-addon' }
const mounted = []
afterEach(() => mounted.splice(0).forEach(({ wrapper, target }) => { wrapper.unmount(); target.remove() }))

function renderGroup(adapter) {
  const target = document.createElement('div')
  document.body.append(target)
  const wrapper = mount(adapter.components.InputGroup, {
    attachTo: target,
    props: { label: 'Monto:', modelValue: '', labelPosition: 'inline' },
    slots: {
      prefix: () => h('span', { class: addonClass[adapter.name] }, h('svg', { 'aria-hidden': 'true' })),
      suffix: () => h('button', { type: 'button' }, 'Aplicar')
    }
  })
  mounted.push({ wrapper, target })
  expect(wrapper.get('[class*="field-inline"]').exists()).toBe(true)
  const group = wrapper.get('.input-group')
  return [group.get('input'), group.get('span[class*="input-addon"], span.input-group-text'), group.get('button')]
}

for (const adapter of [Bootstrap, Terminal, WebTui]) {
  describe(adapter.name + ' inline input-group focus', () => {
    it('shows one shared border on the input, icon addon and button only while focused', () => {
      const stylesheet = document.createElement('style')
      stylesheet.textContent = styles[adapter.name]
      document.head.append(stylesheet)
      try {
        const focused = renderGroup(adapter)
        focused[0].element.focus()
        for (const part of focused) expect(getComputedStyle(part.element).borderColor).toBe(focusColor[adapter.name])
        // Bootstrap collapses the shared borders in its own InputGroup.css; the other two do it here.
        if (adapter.name !== 'bootstrap') {
          for (const part of [focused[0], focused[2]]) expect(getComputedStyle(part.element).marginInlineStart).toBe('-1px')
        }
        for (const part of [focused[0], focused[2]]) {
          expect(getComputedStyle(part.element).outline).toBe('none')
          expect(getComputedStyle(part.element).boxShadow).toBe('none')
        }
        for (const part of renderGroup(adapter)) expect(getComputedStyle(part.element).borderColor).not.toBe(focusColor[adapter.name])
      } finally { stylesheet.remove() }
    })
  })
}

describe('basecoat inline input-group focus', () => {
  it('keeps only the group ring instead of a second ring around the input', () => {
    const stylesheet = document.createElement('style')
    stylesheet.textContent = inlineGroupRules(basecoatCss)
    document.head.append(stylesheet)
    try {
      const focused = renderGroup(Basecoat)
      focused[0].element.focus()
      for (const part of [focused[0], focused[2]]) {
        expect(getComputedStyle(part.element).outline).toBe('none')
        expect(getComputedStyle(part.element).boxShadow).toBe('none')
      }
      expect(getComputedStyle(focused[0].element).borderColor).toBe('var(--border)')
      for (const part of [focused[0], focused[2]]) expect(getComputedStyle(part.element).marginInlineStart).toBe('-1px')
      const idle = renderGroup(Basecoat)
      expect(getComputedStyle(idle[0].element).boxShadow).not.toBe('none')
    } finally { stylesheet.remove() }
  })
})
