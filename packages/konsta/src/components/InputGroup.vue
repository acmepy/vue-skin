<script>
import '@vue-skin/core/input-group.css'
import { createInputGroup } from '@vue-skin/core/input-group'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'ks-input-group',
  addonClass: 'ks-input-addon',
  invalidClass: 'ks-input-group-invalid',
  disabledClass: 'ks-input-group-disabled'
})
</script>
