<script setup>
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { isInputValue, useInputValues } from './inputValues.js'
import InputValues from './InputValues.vue'
import { useKeyboardShortcut } from '../keyboard.js'

defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: [String, Number], id: String, label: String, type: { type: String, default: 'text' }, name: String,
  placeholder: String, help: String, tooltip: String, error: [String, Boolean], validator: Function, disabled: Boolean,
  readonly: Boolean, required: Boolean, autocomplete: String, labelPosition: { type: String, default: 'top', validator: value => ['top', 'inline'].includes(value) }, floating: Boolean, values: [Array, String, Object],
  codeWidth: { type: [String, Number], default: '20%' },
  keyLov: { type: [String, Boolean], default: undefined },
  keyNextItem: { type: [Boolean, String], default: undefined },
  config: { type: Object, required: true }
})
const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur', 'select'])
const inputGroup = ref()
const fields = ref()
const validate = () => inputGroup.value?.validate() ?? Promise.resolve(false)
const isFloating = computed(() => props.floating && props.labelPosition !== 'inline' && Boolean(props.label) && ['text', 'password', 'email', 'search', 'tel', 'url', 'number', 'date', 'time', 'datetime-local'].includes(props.type))
const {
  id: valuesId, open: valuesOpen, mounted: valuesMounted, options: valuesOptions, available: valuesAvailable, disabled: valuesDisabled,
  shortcut, showButton, showFrom, select: selectValue, onOpen: onValuesOpen, restoreFocus
} = useInputValues(props, emit, () => nextTick(validate))
useKeyboardShortcut({
  key: shortcut,
  element: () => fields.value?.querySelector('input'),
  focusOnly: true,
  allowEditable: true,
  enabled: () => valuesAvailable.value && !valuesDisabled.value && !valuesMounted.value,
  run: event => showFrom(event.target)
})
const codeId = computed(() => props.id || `${valuesId}-code`)
const shortcutAttrs = computed(() => valuesAvailable.value && !valuesDisabled.value && shortcut.value
  ? { 'aria-keyshortcuts': shortcut.value } : {})
const remoteValues = shallowRef([])
watch(() => valuesOptions.value?.endpoint, () => { remoteValues.value = [] })
const description = computed(() => {
  const code = props.modelValue
  if (!valuesAvailable.value || code == null || code === '') return ''
  const options = Array.isArray(valuesOptions.value?.data) ? valuesOptions.value.data : remoteValues.value
  const option = options.find(item => isInputValue(item) && item.value === code) ??
    options.find(item => isInputValue(item) && (String(item.value) === String(code) ||
      (props.type === 'number' && item.value !== '' && Number(item.value) === code)))
  return option?.label ?? ''
})
const width = computed(() => typeof props.codeWidth === 'number' ? `${props.codeWidth}px` : props.codeWidth)
const codeStyle = { flex: '0 1 var(--ui-input-lookup-code-width, 20%)', minWidth: 0, width: 0 }
const descriptionStyle = { flex: '1 1 0', minWidth: 0, width: 0 }
defineExpose({ validate })
</script>

<template>
  <div ref="fields" class="ui-input-lookup-fields" :style="{ '--ui-input-lookup-code-width': width }">
    <component :is="config.InputGroup" ref="inputGroup" v-bind="{ ...$attrs, ...shortcutAttrs }"
      class="ui-input-lookup-code" :class="{ 'ui-input-lookup-code-floating': isFloating }" :style="codeStyle"
      :label-position="labelPosition" :id="codeId" :model-value="modelValue" :label="isFloating ? undefined : label" :type="type" :name="name"
      :placeholder="isFloating ? (placeholder || ' ') : placeholder" :help="help" :tooltip="tooltip" :error="error"
      :validator="validator" :disabled="disabled" :readonly="readonly" :required="required" :autocomplete="autocomplete" :key-next-item="keyNextItem"
      @update:model-value="emit('update:modelValue', $event)" @input="emit('input', $event)"
      @change="emit('change', $event)" @focus="emit('focus', $event)" @blur="emit('blur', $event)">
      <template #suffix>
        <label v-if="isFloating" class="ui-input-lookup-floating-label" :for="codeId" :title="tooltip">{{ label }}</label>
        <button v-if="showButton" type="button" class="ui-input-lookup-trigger" :disabled="valuesDisabled"
          aria-label="Abrir lista de valores" title="Abrir lista de valores" aria-haspopup="dialog"
          :aria-expanded="valuesOpen" :aria-controls="valuesMounted ? valuesId : undefined"
          @mousedown.prevent @click="showFrom($event.currentTarget)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" focusable="false">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <input class="ui-input-lookup-description" :class="config.inputClass" :style="descriptionStyle" type="text"
          :value="description" placeholder="Descripción" aria-label="Descripción" disabled />
      </template>
    </component>
  </div>
  <InputValues v-if="valuesMounted" :id="valuesId" v-model="valuesOpen" :modal="config.Modal" :selected="modelValue"
    :options="valuesOptions" @select="selectValue" @load="remoteValues = $event" @open="onValuesOpen" @closed="restoreFocus" />
</template>

<style>
.ui-input-lookup-fields .input-group {
  position: relative;
  flex-wrap: nowrap;
}
.ui-input-lookup-fields .input-group > button.ui-input-lookup-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  padding-inline: .5rem;
  border: 1px solid var(--bs-border-color, var(--border, currentColor));
  border-radius: 0;
  background: var(--bs-body-bg, var(--background, transparent));
  color: inherit;
  cursor: pointer;
}
.ui-input-lookup-fields .input-group > button.ui-input-lookup-trigger:hover:not(:disabled) { background: color-mix(in srgb, currentColor 8%, transparent); }
.ui-input-lookup-fields .input-group > button.ui-input-lookup-trigger:focus-visible { outline: 2px solid var(--bs-primary, var(--ring, currentColor)); outline-offset: -2px; }
.ui-input-lookup-fields .input-group > button.ui-input-lookup-trigger:disabled { opacity: .55; cursor: default; }
.ui-input-lookup-fields :is(.ks-input-group, .sl-input-group) > button.ui-input-lookup-trigger { border-block: 0; }
.ui-input-lookup-fields .input-group > .ui-input-lookup-code-floating {
  min-height: 3.25rem;
  padding-block: 1.2rem .25rem;
}
.ui-input-lookup-code-floating:not(:focus)::placeholder { color: transparent; }
.ui-input-lookup-fields .input-group > .ui-input-lookup-floating-label {
  position: absolute;
  z-index: 1;
  inset-block-start: .3rem;
  inset-inline-start: .65rem;
  max-inline-size: max(0px, calc(var(--ui-input-lookup-code-width, 20%) - 1.3rem));
  margin: 0;
  overflow: hidden;
  pointer-events: none;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .75em;
}
.ui-input-lookup-code-floating:placeholder-shown:not(:focus) ~ .ui-input-lookup-floating-label {
  inset-block-start: 50%;
  translate: 0 -50%;
  font-size: inherit;
}
</style>
