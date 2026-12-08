<script>
import '../styles/base.css'
import '../styles/Button.css'
import { createMenu } from '../../../core/src/primitives/createMenu.js'

export default createMenu({ triggerClass: 'btn btn-outline-secondary dropdown-toggle', menuClass: 'bs-menu' })
</script>

<style>
.bs-menu {
  --ui-menu-fg: var(--bs-body-color);
  --ui-menu-bg: var(--bs-body-bg);
  --ui-menu-border: var(--bs-border-color-translucent);
  --ui-menu-radius: var(--bs-border-radius);
  --ui-menu-active-fg: var(--bs-body-color);
  --ui-menu-active-bg: var(--bs-tertiary-bg);
}
</style>
