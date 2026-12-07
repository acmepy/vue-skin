<script>
import '../../../core/src/primitives/input-group.css'
import '../styles/InputGroup.css'
import { createInputGroup } from '../../../core/src/primitives/inputGroup.js'
import Input from './Input.vue'

export default createInputGroup(Input, {
  addonClass: 'input-group-text'
})
</script>
