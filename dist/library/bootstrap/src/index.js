import InputOtp from './components/InputOtp.vue'
import Alert from './components/Alert.vue'
import Accordion from './components/Accordion.vue'
import Badge from './components/Badge.vue'
import Block from './components/Block.vue'
import Button from './components/Button.vue'
import ButtonGroup from './components/ButtonGroup.vue'
import Card from './components/Card.vue'
import Container from './components/Container.vue'
import Row from './components/Row.vue'
import Col from './components/Col.vue'
import Chart from './components/Chart.vue'
import Checkbox from './components/Checkbox.vue'
import Dialog from './components/Dialog.vue'
import DataTable from './components/DataTable.vue'
import DataTableColumnButton from './components/DataTableColumnButton.vue'
import Dropdown from './components/Dropdown.vue'
import Input from './components/Input.vue'
import { createInputLookup } from '../../core/src/primitives/createInputLookup.js'
import Autocomplete from './components/Autocomplete.vue'
import InputGroup from './components/InputGroup.vue'
import { UiIcon as Icon } from '../../core/src/index.js'
import List from './components/List.vue'
import ListItem from './components/ListItem.vue'
import Link from './components/Link.vue'
import Modal from './components/Modal.vue'
import Navbar from './components/Navbar.vue'
import Radio from './components/Radio.vue'
import Select from './components/Select.vue'
import Sidebar from './components/Sidebar.vue'
import Spinner from './components/Spinner.vue'
import Switch from './components/Switch.vue'
import Tabs from './components/Tabs.vue'
import Stepper from './components/Stepper.vue'
import Toolbar from './components/Toolbar.vue'
import Textarea from './components/Textarea.vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'
import ThemeSelector from './components/ThemeSelector.vue'
import { colors, createBootstrapTheme } from './theme.js'
import Toast from './components/Toast.vue'
import TreeView from './components/TreeView.vue'
import Menu from './components/Menu.vue'

const InputLookup = createInputLookup({ InputGroup, Modal, inputClass: 'form-control' })

export default {
  name: 'bootstrap',
  theme: { colors, create: createBootstrapTheme },
  components: { InputOtp, Toolbar, Stepper, Accordion, Alert, Autocomplete, Badge, Block, Button, ButtonGroup, Card, Chart, Checkbox, Col, Container, Row, DataTable, DataTableColumnButton, Dialog, Dropdown, Icon, Input, InputLookup, InputGroup, Link, List, ListItem, Modal, Navbar, Radio, Select, Sidebar, Spinner, Switch, Tabs, Textarea, ThemeSelector, ThemeSwitcher, Toast, TreeView, Menu },
  install(app) {
    app.component('UiTreeView', TreeView)
  }
}
