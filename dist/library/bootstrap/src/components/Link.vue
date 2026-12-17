<script setup>
import '../styles/base.css'
import '../styles/Button.css'
import { useLinkShortcut } from '../../../core/src/index.js'
defineOptions({ inheritAttrs: false })
const props = defineProps({ href: { type: String, default: '#' }, target: String, disabled: Boolean, shortcut: [String, Boolean] })
const emit = defineEmits(['click'])
const link = useLinkShortcut(props)
function click(event) {
  if (props.disabled) { event.preventDefault(); return }
  emit('click', event)
}
</script>

<template>
  <a ref="link" v-bind="$attrs" :href="disabled ? undefined : href" :target="target" :class="{ disabled }" :aria-disabled="disabled ? 'true' : undefined" :tabindex="disabled ? -1 : undefined" @click="click"><slot /></a>
</template>
