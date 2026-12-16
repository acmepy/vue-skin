<script setup>
import { toRef } from 'vue'
import { useFieldIds } from '../../../core/src/index.js'
const props = defineProps({ id: String, label: String, help: String, tooltip: String, error: [String, Boolean], labelPosition: String, floating: Boolean, boxed: Boolean, floatInBox: Boolean })
const { inputId, helpId, errorId, describedBy } = useFieldIds(toRef(props, 'id'), toRef(props, 'help'), toRef(props, 'error'))
</script>
<template>
  <div class="wt-field" :class="{ 'wt-field-inline': labelPosition === 'inline' && label, 'wt-floating': floating && label && !floatInBox }">
    <label v-if="label && !floating && !boxed" class="label" :for="inputId" :title="tooltip">{{ label }}</label>
    <div v-if="boxed && label && (!floating || floatInBox)" class="wt-input-box"
      :class="{ 'wt-input-box-floating': floating }" box-="round" shear-="top" :data-invalid="error ? 'true' : undefined">
      <label class="wt-input-legend" is-="badge" variant-="background0" :for="inputId" :title="tooltip">{{ label }}</label>
      <div class="wt-field-control" :class="{ 'wt-password-control': $slots['control-end'] }">
        <slot :input-id="inputId" :described-by="describedBy" />
        <slot name="control-end" :input-id="inputId" />
      </div>
    </div>
    <div v-else class="wt-field-control" :class="{ 'wt-password-control': $slots['control-end'] }">
      <slot :input-id="inputId" :described-by="describedBy" />
      <label v-if="label && floating" class="wt-floating-label" :for="inputId" :title="tooltip">{{ label }}</label>
      <slot name="control-end" :input-id="inputId" />
    </div>
    <p v-if="help" :id="helpId" class="wt-help">{{ help }}</p>
    <p v-if="error" :id="errorId" class="wt-error" role="alert">{{ error }}</p>
  </div>
</template>

<style>
.wt-field-inline { display:grid; grid-template-columns:var(--ui-inline-label-width, min(12rem, 35%)) minmax(0,1fr); column-gap:.75rem; align-items:center; }
.wt-field-inline > label { grid-column:1; grid-row:1; margin:0; padding:0; min-width:0; overflow-wrap:anywhere; text-align:end; }
.wt-field-inline > :not(label) { grid-column:2; min-width:0; }
</style>
