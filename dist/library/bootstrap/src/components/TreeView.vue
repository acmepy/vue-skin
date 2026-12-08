<script setup>
import '../styles/base.css'
import '../styles/List.css'
import { computed, useId } from 'vue'
import TreeViewNode from './TreeViewNode.vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: [String, Number],
  orientation: { type: String, default: 'vertical' },
  singleExpand: { type: Boolean, default: undefined },
  label: { type: String, default: 'Navegación' }
})
const singleExpand = computed(() => props.singleExpand ?? props.orientation === 'horizontal')
const branchGroup = useId()
const emit = defineEmits(['update:modelValue', 'select'])

function select(node) {
  emit('update:modelValue', node.id)
  emit('select', node)
}
function closeBranch(event) {
  const branch = event.target.closest('details[open]')
  if (!branch || !event.currentTarget.contains(branch)) return
  event.preventDefault()
  event.stopPropagation()
  branch.open = false
  branch.querySelector('summary')?.focus()
}
</script>

<template>
  <nav class="ui-tree-view" :data-orientation="orientation" :aria-label="label" @keydown.esc="closeBranch">
    <ul class="list-unstyled mb-0 ui-tree-view-root">
      <TreeViewNode v-for="node in items" :key="node.id" :node="node" :active="modelValue"
        :branch-group="singleExpand ? branchGroup : undefined" @select="select" />
    </ul>
  </nav>
</template>

<style>
.ui-tree-view summary { display: list-item; list-style-position: inside; cursor: pointer; }
.ui-tree-view summary[aria-disabled=true] { color: var(--bs-secondary-color); cursor: default; }
.ui-tree-view summary:focus-visible { outline: 2px solid var(--bs-primary); outline-offset: -2px; }
.ui-tree-view-children { padding-inline-start: 1rem; }
.ui-tree-view-divider { border-block-start: 1px solid var(--bs-border-color); margin-block: .25rem; }
.ui-tree-view-item-content { display: inline-flex; align-items: center; gap: .5rem; max-inline-size: 100%; vertical-align: middle; }
.ui-tree-view-item-content > span:last-child { min-inline-size: 0; overflow-wrap: anywhere; }
.ui-tree-view-icon { position: static; display: inline-block; flex: 0 0 auto; }
.ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > details > summary { list-style: none; }
.ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > details > summary::-webkit-details-marker { display: none; }
@media (min-width: 768px) {
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root { display: flex; flex-wrap: wrap; gap: .5rem; }
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li { position: relative; }
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > .ui-tree-view-divider {
    border-block-start: 0;
    border-inline-start: 1px solid var(--bs-border-color);
    margin: .5rem .25rem;
  }
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > .list-group-item,
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > details > summary { padding: .5rem .75rem; }
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > .list-group-item > .ui-tree-view-item-content,
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > details > summary > .ui-tree-view-item-content { gap: .25rem; }
  .ui-tree-view[data-orientation=horizontal] > .ui-tree-view-root > li > details > .ui-tree-view-children {
    position: absolute;
    inset-inline-start: 0;
    z-index: 10;
    min-inline-size: max(100%, 12rem);
    padding: .25rem;
    background: var(--bs-body-bg);
    border: 1px solid var(--bs-border-color);
    border-radius: var(--bs-border-radius);
  }
}
</style>
