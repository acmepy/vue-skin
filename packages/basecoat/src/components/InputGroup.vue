<script>
import '@vue-skin/core/input-group.css'
import { createInputGroup } from '@vue-skin/core/input-group'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'bc-input-group',
  addonClass: 'bc-input-addon'
})
</script>
