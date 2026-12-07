<script>
import '@vue-skin/core/input-group.css'
import '../styles/InputGroup.css'
import { createInputGroup } from '@vue-skin/core/input-group'
import Input from './Input.vue'

export default createInputGroup(Input, {
  addonClass: 'input-group-text'
})
</script>
