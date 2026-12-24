import { createMenu } from '../../core/src/primitives/createMenu.js'
import InputOtp from './components/InputOtp.vue'
import { Button, ButtonGroup, Badge, Spinner, Card, Block, Link, Navbar, Container, Row, Col, Icon } from './components/basic.js'
import Input from './components/Input.vue'
import { createInputLookup } from '../../core/src/primitives/createInputLookup.js'
import InputGroup from './components/InputGroup.vue'
import Select from './components/Select.vue'
import Textarea from './components/Textarea.vue'
import Checkbox from './components/Checkbox.vue'
import Radio from './components/Radio.vue'
import Switch from './components/Switch.vue'
import Autocomplete from './components/Autocomplete.vue'
import List from './components/List.vue'
import ListItem from './components/ListItem.vue'
import DataTable from './components/DataTable.vue'
import DataTableColumnButton from './components/DataTableColumnButton.vue'
import Chart from './components/Chart.vue'
import Modal from './components/Modal.vue'
import Dialog from './components/Dialog.vue'
import Sidebar from './components/Sidebar.vue'
import Dropdown from './components/Dropdown.vue'
import Tabs from './components/Tabs.vue'
import Stepper from './components/Stepper.vue'
import Toolbar from './components/Toolbar.vue'
import Accordion from './components/Accordion.vue'
import Alert from './components/Alert.vue'
import Toast from './components/Toast.vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'
import ThemeSelector from './components/ThemeSelector.vue'
import { colors, createKonstaTheme } from './theme.js'
import './styles/vendor/konsta.css'
import './styles/integration.css'
import { computed } from 'vue'

export const adapterName = 'konsta'
const Menu = createMenu({ Button, menuClass: 'ks-menu' })
const InputLookup = createInputLookup({ InputGroup, Modal, inputClass: 'input' })

export default {
  name: adapterName,
  install(app) {
    // Native Konsta controls use their official context without requiring a k-app wrapper.
    app.provide('KonstaContext', computed(() => ({ theme: 'material', dark: true, materialTouchRipple: false, iosHoverHighlight: false })))
  },
  theme: { colors, create: createKonstaTheme },
  components: { Menu, InputOtp, Toolbar, Stepper, Button, ButtonGroup, Badge, Spinner, Card, Block, Link, Navbar, Container, Row, Col, Icon, Input, InputLookup, InputGroup, Select, Textarea, Checkbox, Radio, Switch, Autocomplete, List, ListItem, DataTable, DataTableColumnButton, Chart, Modal, Dialog, Sidebar, Dropdown, Tabs, Accordion, Alert, Toast, ThemeSwitcher, ThemeSelector }
}
