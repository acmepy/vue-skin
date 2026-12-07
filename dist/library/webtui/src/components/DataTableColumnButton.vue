<script setup>
import { UiIcon } from '../../../core/src/index.js'
import { Button, ButtonGroup, Link, buttonAttrs } from './basic.js'
defineProps({ items: { type: Array, default: () => [] }, size: String, variant: { default: 'outline-secondary' } })
const emit = defineEmits(['select'])
</script>
<template>
  <ButtonGroup :size="size" label="Acciones de fila">
    <component v-for="(item, index) in items" :key="index" :is="item.link ? Link : Button"
      :href="item.link" :disabled="item.disabled"
      v-bind="item.link ? buttonAttrs(item.variant || variant, size) : { variant: item.variant || variant, size }"
      :title="item.label" :aria-label="item.label" @click="!item.disabled && !item.link && emit('select', item)">
      <UiIcon v-if="item.icon" :name="item.icon" :size="size === 'sm' ? 'sm' : 'md'" />
      <span v-else>{{ item.label }}</span>
    </component>
  </ButtonGroup>
</template>
