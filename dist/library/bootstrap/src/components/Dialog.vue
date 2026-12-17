<script setup>
import '../styles/base.css'
import Button from './Button.vue'
import ButtonGroup from './ButtonGroup.vue'
import Input from './Input.vue'
import Modal from './Modal.vue'
import Spinner from './Spinner.vue'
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
  <Modal :model-value="modelValue" :title="modalTitle()" :class="[state && `ui-dialog-${state.variant}`, { 'bs-preloader-compact': type === 'preloader' && !title && !message }]" :aria-label="type === 'preloader' ? (title || 'Cargando') : undefined" centered :closable="type !== 'preloader'" :close-on-backdrop="false" @update:model-value="visibilityChanged" @opened="focusAccept" @closed="emit('closed')">
    <template v-if="state" #header>
      <div class="d-flex align-items-center gap-3">
        <UiIcon v-if="type === 'info'" name="mdi:information-outline" size="xl" class="flex-shrink-0" />
        <UiIcon v-else-if="type === 'success'" name="mdi:check-circle-outline" size="xl" class="flex-shrink-0" />
        <UiIcon v-else-if="type === 'warning'" name="mdi:alert-outline" size="xl" class="flex-shrink-0" />
        <UiIcon v-else name="mdi:close-circle-outline" size="xl" class="flex-shrink-0" />
        <h2 class="modal-title fs-5">{{ modalTitle() }}</h2>
      </div>
    </template>
    <p v-if="message && type !== 'preloader'" class="mb-0" :role="state ? (type === 'warning' || type === 'error' ? 'alert' : 'status') : undefined">{{ message }}</p>
    <Input v-if="isPrompt()" :model-value="inputValue" :label="label" :placeholder="placeholder" autofocus @update:model-value="emit('update:inputValue', $event)" />
    <div v-if="type === 'preloader'" class="bs-loader d-flex flex-column align-items-center gap-2 text-center">
      <strong v-if="title">{{ title }}</strong>
      <Spinner />
      <p v-if="message" class="mb-0">{{ message }}</p>
    </div>
    <template v-if="type !== 'preloader'" #footer>
      <div v-if="hasChoice()">
        <ButtonGroup label="Opciones">
          <Button v-for="(btn, i) in props.buttons" :key="i" ref="choiceButtons" :variant="btn.variant ?? 'primary'" :autofocus="i === 0 && !isPrompt()" @click="choose(btn.value)">{{ btn.label }}</Button>
        </ButtonGroup>
      </div>
      <div v-else>
        <Button v-if="canCancel()" variant="secondary" @click="cancel">{{ cancelText }}</Button>
        <Button ref="acceptButton" :autofocus="!isPrompt()" :variant="state?.variant ?? 'primary'" @click="accept">{{ acceptText }}</Button>
      </div>
    </template>
  </Modal>
</template>

<style>
.bs-loader { overflow-wrap:anywhere; }
.bs-loader p { white-space:pre-line; }
.bs-preloader-compact .modal-dialog { width:fit-content; margin-inline:auto; }
.ui-dialog-info .modal-header { background-color: var(--bs-info-bg-subtle); color: var(--bs-info-text-emphasis); border-color: var(--bs-info-border-subtle); }
.ui-dialog-success .modal-header { background-color: var(--bs-success-bg-subtle); color: var(--bs-success-text-emphasis); border-color: var(--bs-success-border-subtle); }
.ui-dialog-warning .modal-header { background-color: var(--bs-warning-bg-subtle); color: var(--bs-warning-text-emphasis); border-color: var(--bs-warning-border-subtle); }
.ui-dialog-danger .modal-header { background-color: var(--bs-danger-bg-subtle); color: var(--bs-danger-text-emphasis); border-color: var(--bs-danger-border-subtle); }
</style>
