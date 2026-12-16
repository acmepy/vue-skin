<script setup>
import '../styles/base.css'
import '../styles/Input.css'
import FormField from './FormField.vue'
import { computed, ref, watch } from 'vue'
import PasswordToggle from './PasswordToggle.vue'
import { InputControl, useInputNextKey } from '../../../core/src/primitives/inputGroup.js'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: [String, Number], id: String, label: String, type: { type: String, default: 'text' }, name: String,
  placeholder: String, help: String, tooltip: String, error: [String, Boolean], validator: Function, disabled: Boolean,
  readonly: Boolean, required: Boolean, autocomplete: String, labelPosition: { type: String, default: 'top', validator: value => ['top', 'inline'].includes(value) }, floating: Boolean, controlLayout: Object, keyNextItem: [Boolean, String]
})
const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const passwordVisible = ref(false)
const inputType = computed(() => props.type === 'password' && passwordVisible.value ? 'text' : props.type)
watch([() => props.type, () => props.disabled], () => { passwordVisible.value = false })
const validationError = ref('')
const displayedError = computed(() => props.error || validationError.value)
const isFloating = computed(() => props.floating && props.labelPosition !== 'inline' && Boolean(props.label) && ['text', 'password', 'email', 'search', 'tel', 'url', 'number', 'date', 'time', 'datetime-local'].includes(props.type))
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
const input = ref()
useInputNextKey({ element: input, key: () => props.keyNextItem, validate, disabled: () => props.disabled })
defineExpose({ validate })
</script>

<template>
  <FormField :label-position="labelPosition" :id="id" :label="label" :help="help" :tooltip="tooltip" :floating="isFloating" :error="displayedError">
    <template #default="field">
      <component :is="controlLayout || InputControl" v-bind="controlLayout ? { invalid: Boolean(displayedError), disabled } : {}">
        <slot v-if="controlLayout" name="prefix" />
        <input v-bind="$attrs" ref="input" :id="field.inputId" class="form-control" :class="{ 'is-invalid': displayedError }" :type="inputType"
          :name="name" :value="modelValue" :placeholder="isFloating ? (placeholder || label) : placeholder" :disabled="disabled" :readonly="readonly"
          :required="required" :autocomplete="autocomplete" :aria-invalid="displayedError ? 'true' : undefined"
          :aria-describedby="field.describedBy" @input="update" @change="emit('change', $event)"
          @focus="emit('focus', $event)" @blur="validate(); emit('blur', $event)" />
        <PasswordToggle v-if="controlLayout && type === 'password'" class="bs-password-toggle-group"
          :visible="passwordVisible" :disabled="disabled" :controls="field.inputId" @toggle="passwordVisible = !passwordVisible" />
        <slot v-if="controlLayout" name="suffix" />
      </component>
    </template>
    <template v-if="!controlLayout && type === 'password'" #control-end="field">
      <PasswordToggle :visible="passwordVisible" :disabled="disabled" :controls="field.inputId" @toggle="passwordVisible = !passwordVisible" />
    </template>
  </FormField>
</template>
