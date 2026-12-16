<script setup>
import { toRef } from 'vue'
import { useFieldIds } from '../../../core/src/index.js'
const props = defineProps({ id: String, label: String, help: String, tooltip: String, error: [String, Boolean], labelPosition: String, floating: Boolean })
const { inputId, helpId, errorId, describedBy } = useFieldIds(toRef(props, 'id'), toRef(props, 'help'), toRef(props, 'error'))
</script>
<template>
  <div class="tc-field" :class="{ 'tc-field-inline': labelPosition === 'inline' && label, 'tc-floating': floating && label }">
    <label v-if="label && !floating" class="label" :for="inputId" :title="tooltip">{{ label }}</label>
    <div class="tc-field-control" :class="{ 'tc-password-control': $slots['control-end'] }"><slot :input-id="inputId" :described-by="describedBy" /><label v-if="label && floating" class="tc-floating-label" :for="inputId" :title="tooltip">{{ label }}</label><slot name="control-end" :input-id="inputId" /></div>
    <p v-if="help" :id="helpId" class="tc-help">{{ help }}</p>
    <p v-if="error" :id="errorId" class="tc-error" role="alert">{{ error }}</p>
  </div>
</template>

<style>
.tc-field-inline { display:grid; grid-template-columns:var(--ui-inline-label-width, min(12rem, 35%)) minmax(0,1fr); column-gap:.75rem; align-items:center; }
.tc-field-inline > label { grid-column:1; grid-row:1; margin:0; padding:0; min-width:0; overflow-wrap:anywhere; text-align:end; }
.tc-field-inline > :not(label) { grid-column:2; min-width:0; }
</style>
