<script>
import '@vue-skin/core/input-group.css'
import { createInputGroup } from '@vue-skin/core/input-group'
import Input from './Input.vue'

export default createInputGroup(Input, {
  groupClass: 'sl-input-group',
  addonClass: 'sl-input-addon'
})
</script>
