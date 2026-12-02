<script setup>
import '../styles/base.css'
import '../styles/Input.css'
import FormField from './FormField.vue'
import { computed, ref, watch } from 'vue'
import PasswordToggle from './PasswordToggle.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: [String, Number], id: String, label: String, type: { type: String, default: 'text' }, name: String,
  placeholder: String, help: String, tooltip: String, error: [String, Boolean], validator: Function, disabled: Boolean,
  readonly: Boolean, required: Boolean, autocomplete: String, floating: Boolean
})
const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const passwordVisible = ref(false)
const inputType = computed(() => props.type === 'password' && passwordVisible.value ? 'text' : props.type)
watch([() => props.type, () => props.disabled], () => { passwordVisible.value = false })
const validationError = ref('')
const displayedError = computed(() => props.error || validationError.value)
const isFloating = computed(() => props.floating && Boolean(props.label) && ['text', 'password', 'email', 'search', 'tel', 'url', 'number', 'date', 'time', 'datetime-local'].includes(props.type))
let validationRun = 0
async function validate() {
  if (!props.validator) return !displayedError.value
  const run = ++validationRun
  try {
    const result = await props.validator(props.modelValue)
    if (run !== validationRun) return !validationError.value
    validationError.value = result === false ? 'Valor inválido' : typeof result === 'string' ? result : ''
  } catch (error) {
    if (run === validationRun) validationError.value = error?.message || 'Valor inválido'
  }
  return !validationError.value
}
function update(event) {
  validationError.value = ''
  const value = props.type === 'number' && event.target.value !== '' ? event.target.valueAsNumber : event.target.value
  emit('update:modelValue', value)
  emit('input', event)
}
defineExpose({ validate })
</script>

<template>
  <FormField v-bind="props" :floating="isFloating" :error="displayedError">
    <template #default="field">
      <input v-bind="$attrs" :id="field.inputId" class="form-control" :class="{ 'is-invalid': displayedError }" :type="inputType"
        :name="name" :value="modelValue" :placeholder="isFloating ? (placeholder || label) : placeholder" :disabled="disabled" :readonly="readonly"
        :required="required" :autocomplete="autocomplete" :aria-invalid="displayedError ? 'true' : undefined"
        :aria-describedby="field.describedBy" @input="update" @change="emit('change', $event)"
        @focus="emit('focus', $event)" @blur="validate(); emit('blur', $event)" />
    </template>
    <template v-if="type === 'password'" #control-end="field">
      <PasswordToggle :visible="passwordVisible" :disabled="disabled" :controls="field.inputId" @toggle="passwordVisible = !passwordVisible" />
    </template>
  </FormField>
</template>
