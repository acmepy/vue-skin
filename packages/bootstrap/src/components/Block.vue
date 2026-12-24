<script setup>
import '../styles/base.css'
import '../styles/Block.css'
defineProps({ title: String })
</script>

<template>
  <fieldset class="block">
    <legend v-if="title || $slots.legend" class="block-legend"><slot name="legend">{{ title }}</slot></legend>
    <div v-if="$slots.default" class="block-body"><slot /></div>
  </fieldset>
</template>
