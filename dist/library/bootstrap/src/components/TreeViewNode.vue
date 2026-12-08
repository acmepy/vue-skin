<script setup>
import { UiIcon } from '../../../core/src/index.js'
import { useId } from 'vue'

defineProps({ node: { type: Object, required: true }, active: [String, Number], disabled: Boolean, branchGroup: String })
const childGroup = useId()
const emit = defineEmits(['select'])
</script>

<template>
  <li v-if="node.divider" class="ui-tree-view-divider" role="separator"></li>
  <li v-else>
    <details v-if="node.children?.length" :open="node.expanded || undefined" :name="branchGroup">
      <summary class="list-group-item list-group-item-action" :aria-disabled="disabled || node.disabled || undefined"
        :tabindex="disabled || node.disabled ? -1 : undefined" @click="(disabled || node.disabled) && $event.preventDefault()">
        <span class="ui-tree-view-item-content">
          <UiIcon v-if="node.icon" :name="node.icon" size="sm" class="ui-tree-view-icon" />
          <span>{{ node.label }}</span>
        </span>
      </summary>
      <ul class="list-unstyled mb-0 ui-tree-view-children">
        <TreeViewNode v-for="child in node.children" :key="child.id" :node="child" :active="active"
          :disabled="disabled || node.disabled" :branch-group="branchGroup ? childGroup : undefined" @select="emit('select', $event)" />
      </ul>
    </details>
    <component v-else :is="node.href ? 'a' : 'button'" class="list-group-item list-group-item-action"
      :class="{ active: active === node.id, disabled: disabled || node.disabled }"
      :type="node.href ? undefined : 'button'" :href="disabled || node.disabled ? undefined : node.href"
      :disabled="!node.href && (disabled || node.disabled) ? true : undefined"
      :aria-disabled="disabled || node.disabled || undefined" :aria-current="active === node.id ? 'true' : undefined"
      @click="disabled || node.disabled ? $event.preventDefault() : emit('select', node)">
      <span class="ui-tree-view-item-content">
        <UiIcon v-if="node.icon" :name="node.icon" size="sm" class="ui-tree-view-icon" />
        <span>{{ node.label }}</span>
      </span>
    </component>
  </li>
</template>
