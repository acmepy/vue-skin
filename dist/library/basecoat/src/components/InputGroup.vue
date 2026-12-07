<script>
import '../../../core/src/primitives/input-group.css'
import { createInputGroup } from '../../../core/src/primitives/inputGroup.js'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'bc-input-group',
  addonClass: 'bc-input-addon'
})
</script>
