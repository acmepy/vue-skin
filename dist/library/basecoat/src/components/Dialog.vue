<script setup>
import { Button, ButtonGroup } from './basic.js'
import Input from './Input.vue'
import Modal from './Modal.vue'
import { Spinner } from './basic.js'
import { UiIcon } from '../../../core/src/index.js'
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  type: { type: String, default: 'alert' },
  title: String,
  message: String,
  label: String,
  inputValue: String,
  placeholder: String,
  acceptText: { type: String, default: 'Aceptar' },
  cancelText: { type: String, default: 'Cancelar' },
  buttons: Array
})
const emit = defineEmits(['update:modelValue', 'update:inputValue', 'accept', 'cancel', 'choice', 'closed'])
const acceptButton = ref()
const choiceButtons = ref()
function focusAccept() {
  if (props.modelValue && !isPrompt()) {
    const el = acceptButton.value?.$el ?? (Array.isArray(choiceButtons.value) ? choiceButtons.value[0]?.$el : choiceButtons.value?.$el)
    el?.focus()
  }
}
const isPrompt = () => props.type === 'prompt'
const canCancel = () => props.type === 'confirm' || props.type === 'prompt'
const hasChoice = () => Array.isArray(props.buttons) && props.buttons.length > 0
const states = {
  info: { title: 'Información', variant: 'info' },
  success: { title: 'Operación realizada', variant: 'success' },
  warning: { title: 'Advertencia', variant: 'warning' },
  error: { title: 'Error', variant: 'danger' }
}
const state = computed(() => states[props.type])
const modalTitle = () => props.type === 'preloader' ? undefined : (props.title ?? state.value?.title)

function accept() {
  emit('accept', isPrompt() ? props.inputValue : undefined)
  emit('update:modelValue', false)
}
function cancel() {
  emit('cancel')
  emit('update:modelValue', false)
}
function choose(value) {
  emit('choice', value)
  emit('update:modelValue', false)
}
function visibilityChanged(visible) {
  if (visible || props.type === 'preloader') return
  cancel()
}
</script>
<template>
<Modal :model-value="modelValue" :title="modalTitle()" :tone="state?.variant" :class="{ 'bc-preloader-compact': type === 'preloader' && !title && !message }" :aria-label="type === 'preloader' ? (title || 'Cargando') : undefined" centered :closable="type !== 'preloader'" :close-on-backdrop="false" @update:model-value="visibilityChanged" @opened="focusAccept" @closed="emit('closed')">
  <p v-if="message && type !== 'preloader'" :role="type === 'error' || type === 'warning' ? 'alert' : undefined">{{ message }}</p>
  <Input v-if="isPrompt()" :model-value="inputValue" :label="label" :placeholder="placeholder" autofocus @update:model-value="emit('update:inputValue', $event)" />
  <div v-if="type === 'preloader'" class="bc-loader">
    <strong v-if="title">{{ title }}</strong>
    <Spinner />
    <p v-if="message">{{ message }}</p>
  </div>
  <template v-if="type !== 'preloader'" #footer><div v-if="hasChoice()">
    <ButtonGroup label="Opciones">
      <Button v-for="(btn, i) in props.buttons" :key="i" ref="choiceButtons" :variant="btn.variant ?? 'primary'" :autofocus="i === 0 && !isPrompt()" @click="choose(btn.value)">{{ btn.label }}</Button>
    </ButtonGroup>
  </div><div v-else><Button v-if="canCancel()" variant="secondary" @click="cancel">{{ cancelText }}</Button><Button ref="acceptButton" :autofocus="!isPrompt()" :variant="state?.variant ?? 'primary'" @click="accept">{{ acceptText }}</Button></div></template>
</Modal>
</template>

