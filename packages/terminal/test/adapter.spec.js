import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import Terminal from '../src/index.js'
import { adapterSuite } from '../../../tests/adapters/shared.js'
adapterSuite(Terminal, 'tc')

it('shares the Terminal spinner between loading buttons and blocking dialogs', () => {
  const { Button, Dialog, Spinner } = Terminal.components
  const button = mount(Button, { props: { loading: true } })
  const dialog = mount(Dialog, { props: { modelValue: true, type: 'preloader' } })
  try {
    const buttonSpinner = button.getComponent(Spinner)
    expect(buttonSpinner.get('.tc-spinner').attributes('data-size')).toBe('sm')
    expect(buttonSpinner.attributes('aria-hidden')).toBe('true')
    expect(dialog.getComponent(Spinner).text()).toContain('Cargando')
  } finally {
    button.unmount()
    dialog.unmount()
  }
})
