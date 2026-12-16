<script setup>
import '../styles/base.css'
import '../styles/FormField.css'
import '../styles/FloatingLabel.css'
import '../styles/Tooltip.css'
import { Tooltip } from 'bootstrap'
import { onBeforeUnmount, ref, toRef, watch } from 'vue'
import { useFieldIds } from '../../../core/src/index.js'

const props = defineProps({
  id: String,
  label: String,
  labelPosition: String, floating: Boolean,
  help: String,
  tooltip: String,
  error: [String, Boolean]
})

const { inputId, helpId, errorId, describedBy } = useFieldIds(
  toRef(props, 'id'),
  toRef(props, 'help'),
  toRef(props, 'error')
)
const labelElement = ref()
let tooltipInstance

watch([labelElement, toRef(props, 'tooltip')], ([element, tooltip]) => {
  tooltipInstance?.dispose()
  tooltipInstance = element && tooltip ? Tooltip.getOrCreateInstance(element) : undefined
}, { flush: 'post' })
onBeforeUnmount(() => tooltipInstance?.dispose())
</script>

<template>
  <div class="mb-3" :class="{ 'bs-field-inline': labelPosition === 'inline' && label }">
    <div v-if="floating && label" class="form-floating" :class="{ 'bs-password-control': $slots['control-end'] }">
      <slot :input-id="inputId" :described-by="describedBy" />
      <label ref="labelElement" :for="inputId" :title="tooltip || undefined" :data-bs-toggle="tooltip ? 'tooltip' : undefined">{{ label }}</label>
      <slot name="control-end" :input-id="inputId" />
    </div>
    <template v-else>
      <label v-if="label" ref="labelElement" class="form-label" :for="inputId" :title="tooltip || undefined" :data-bs-toggle="tooltip ? 'tooltip' : undefined">
        {{ label }}
      </label>
      <div v-if="$slots['control-end']" class="bs-password-control">
        <slot :input-id="inputId" :described-by="describedBy" />
        <slot name="control-end" :input-id="inputId" />
      </div>
      <slot v-else :input-id="inputId" :described-by="describedBy" />
    </template>
    <div v-if="help" :id="helpId" class="form-text">{{ help }}</div>
    <div v-if="error" :id="errorId" class="invalid-feedback d-block">{{ error }}</div>
  </div>
</template>

<style>
.bs-field-inline { display:grid; grid-template-columns:var(--ui-inline-label-width, min(12rem, 35%)) minmax(0,1fr); column-gap:.75rem; align-items:center; }
.bs-field-inline > label { grid-column:1; grid-row:1; margin:0; padding:0; min-width:0; overflow-wrap:anywhere; text-align:end; }
.bs-field-inline > :not(label) { grid-column:2; min-width:0; }
.bs-field-inline .input-group:focus-within > :is(input, .input-group-text, .btn, button, [role="button"]) { border-color:var(--bs-primary); }
.bs-field-inline .input-group:focus-within > :is(input:not(.is-invalid), button, [role="button"]) { outline:none !important; box-shadow:none !important; }
</style>
