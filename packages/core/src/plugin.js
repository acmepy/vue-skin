import { validateAdapter } from './contract.js'
import { componentContracts } from './contracts/components.js'
import { createDialogService } from './dialog.js'
import { createThemeService, themeKey } from './theme.js'

export function createVueSkin({ adapter, theme: themeOptions } = {}) {
  const validAdapter = validateAdapter(adapter)
  const dialog = createDialogService(validAdapter)
  const theme = createThemeService(validAdapter, themeOptions)

  return {
    dialog,
    theme,
    install(app, options = {}) {
      for (const component of Object.keys(componentContracts)) {
        const implementation = validAdapter.components[component]
        if (implementation) app.component(`Ui${component}`, implementation)
      }

      app.component('UiDialogHost', dialog.Host)
      app.provide('uiDialog', dialog)
      app.config.globalProperties.$uiDialog = dialog
      app.provide(themeKey, theme)
      theme.start()
      app.onUnmount?.(() => theme.stop())

      validAdapter.install?.(app, options)
    }
  }
}
