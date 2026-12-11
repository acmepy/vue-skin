<script setup>
import '../styles/base.css'
import '../styles/Button.css'
import Spinner from './Spinner.vue'
import { useButtonShortcut } from '../../../core/src/index.js'
defineOptions({ inheritAttrs: false })

const props = defineProps({
  variant: { type: String, default: 'primary' },
  size: String,
  disabled: Boolean,
  loading: Boolean,
  type: { type: String, default: 'button' },
  shortcut: [String, Boolean]
})
const button = useButtonShortcut(props)
</script>

<template>
  <button
    ref="button"
    v-bind="$attrs"
    class="btn"
    :class="[`btn-${variant}`, size ? `btn-${size}` : null]"
    :type="type"
    :disabled="disabled || loading"
  >
    <Spinner v-if="loading" size="sm" label="" class="me-2" aria-hidden="true" />
    <slot name="icon" />
    <slot />
  </button>
</template>
