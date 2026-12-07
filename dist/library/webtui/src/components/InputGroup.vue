<script>
import '../../../core/src/primitives/input-group.css'
import { createInputGroup } from '../../../core/src/primitives/inputGroup.js'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'wt-input-group',
  addonClass: 'wt-input-addon',
  supportsFloating: true
})
</script>
