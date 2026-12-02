<script setup>
import { computed, ref, watch } from 'vue'
import PasswordToggle from './PasswordToggle.vue'
import FormField from './FormField.vue'

defineOptions({ inheritAttrs: false })
const props = defineProps({ modelValue: [String, Number], id: String, label: String, type: { type: String, default: 'text' }, name: String, placeholder: String, prefix: String, suffix: String, help: String, tooltip: String, error: [String, Boolean], validator: Function, disabled: Boolean, readonly: Boolean, required: Boolean, autocomplete: String })
const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const passwordVisible = ref(false)
const inputType = computed(() => props.type === 'password' && passwordVisible.value ? 'text' : props.type)
watch([() => props.type, () => props.disabled], () => { passwordVisible.value = false })
const validationError = ref('')
const displayedError = computed(() => props.error || validationError.value)
let validationRun = 0
async function validate() {
  if (!props.validator) return !displayedError.value
  const run = ++validationRun
  try { const result = await props.validator(props.modelValue); if (run === validationRun) validationError.value = result === false ? 'Valor inválido' : typeof result === 'string' ? result : '' }
  catch (error) { if (run === validationRun) validationError.value = error?.message || 'Valor inválido' }
  return !validationError.value
}
function update(event) { validationError.value = ''; emit('update:modelValue', props.type === 'number' && event.target.value !== '' ? event.target.valueAsNumber : event.target.value); emit('input', event) }
defineExpose({ validate })
</script>
<template>
<FormField :id="id" :label="label" :help="help" :tooltip="tooltip" :error="displayedError" v-slot="field">
  <div class="input-group ks-input-group" :class="{ 'ks-input-group-invalid': displayedError, 'ks-input-group-disabled': disabled }">
    <span v-if="prefix" class="ks-input-addon">{{ prefix }}</span><slot name="prefix" />
    <input v-bind="$attrs" class="input" :id="field.inputId" :type="inputType" :name="name" :value="modelValue" :placeholder="placeholder" :disabled="disabled" :readonly="readonly" :required="required" :autocomplete="autocomplete" :aria-invalid="displayedError ? 'true' : undefined" :aria-describedby="field.describedBy" @input="update" @change="emit('change', $event)" @focus="emit('focus', $event)" @blur="validate(); emit('blur', $event)" />
    <PasswordToggle v-if="type === 'password'" class="ks-password-toggle-group" :visible="passwordVisible" :disabled="disabled" :controls="field.inputId" @toggle="passwordVisible = !passwordVisible" />
    <span v-if="suffix" class="ks-input-addon">{{ suffix }}</span><slot name="suffix" />
  </div>
</FormField>
</template>
