<script setup>
import { computed, toRef } from 'vue'
import { useFieldIds } from '../../../core/src/index.js'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: [Boolean, String, Number], id: String, label: String, help: String, tooltip: String, error: [String, Boolean],
  disabled: Boolean, required: Boolean, trueValue: { default: true }, falseValue: { default: false }
})
const emit = defineEmits(['update:modelValue', 'change'])
const checked = computed(() => props.modelValue === props.trueValue)
const { inputId, helpId, errorId, describedBy } = useFieldIds(toRef(props, 'id'), toRef(props, 'help'), toRef(props, 'error'))
function update(event) { emit('update:modelValue', event.target.checked ? props.trueValue : props.falseValue); emit('change', event) }
</script>
<template>
<div class="wt-field">
  <component :is="label ? 'label' : 'div'" class="wt-check-row" :for="label ? inputId : undefined" :title="label ? tooltip : undefined">
    <input v-bind="$attrs" class="input" :id="inputId" type="checkbox" is-="switch" role="switch" :checked="checked" :disabled="disabled" :required="required" :aria-checked="checked" :aria-invalid="error ? 'true' : undefined" :aria-describedby="describedBy" @change="update" />
    <span v-if="label">{{ label }}</span>
  </component>
  <p v-if="help" :id="helpId" class="wt-help">{{ help }}</p><p v-if="error" :id="errorId" class="wt-error" role="alert">{{ error }}</p>
</div>
</template>
