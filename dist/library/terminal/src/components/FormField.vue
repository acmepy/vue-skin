<script setup>
import { toRef } from 'vue'
import { useFieldIds } from '../../../core/src/index.js'
const props = defineProps({ id: String, label: String, help: String, tooltip: String, error: [String, Boolean], floating: Boolean })
const { inputId, helpId, errorId, describedBy } = useFieldIds(toRef(props, 'id'), toRef(props, 'help'), toRef(props, 'error'))
</script>
<template>
  <div class="tc-field" :class="{ 'tc-floating': floating && label }">
    <label v-if="label && !floating" class="label" :for="inputId" :title="tooltip">{{ label }}</label>
    <div class="tc-field-control" :class="{ 'tc-password-control': $slots['control-end'] }"><slot :input-id="inputId" :described-by="describedBy" /><label v-if="label && floating" class="tc-floating-label" :for="inputId" :title="tooltip">{{ label }}</label><slot name="control-end" :input-id="inputId" /></div>
    <p v-if="help" :id="helpId" class="tc-help">{{ help }}</p>
    <p v-if="error" :id="errorId" class="tc-error" role="alert">{{ error }}</p>
  </div>
</template>
