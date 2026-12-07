<script>
import '../../../core/src/primitives/input-group.css'
import { createInputGroup } from '../../../core/src/primitives/inputGroup.js'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'ks-input-group',
  addonClass: 'ks-input-addon',
  invalidClass: 'ks-input-group-invalid',
  disabledClass: 'ks-input-group-disabled'
})
</script>
