<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import Modal from './Modal.vue'
import Input from './Input.vue'
import DataTable from './DataTable.vue'
import { Button } from './basic.js'

const props = defineProps({
  modelValue: Boolean, title: { type: String, default: 'Lista de valores' },
  items: { type: Array, default: () => [] }, selected: [String, Number],
  valueKey: { type: String, default: 'id' }, codeKey: { type: String, default: 'codigo' }, labelKey: { type: String, default: 'nombre' },
  codeLabel: { type: String, default: 'Código' }, nameLabel: { type: String, default: 'Nombre' },
  query: { type: String, default: '' }, filterPosition: { type: String, default: 'top', validator: value => ['top', 'bottom', 'external'].includes(value) },
  filterLabel: { type: String, default: 'Filtrar valores' }, emptyText: { type: String, default: 'No hay registros disponibles.' },
  noResultsText: { type: String, default: 'No hay coincidencias.' }, cancelLabel: { type: String, default: 'Cancelar' },
  closable: Boolean, disabled: Boolean, closeOnSelect: { type: Boolean, default: true },
  verticalBorders: { type: Boolean, default: true }, horizontalBorders: { type: Boolean, default: true },
  width: { type: [String, Number], default: '40rem' }, height: { type: [String, Number], default: '28rem' }, codeWidth: { type: String, default: '8rem' }
})
const emit = defineEmits(['update:modelValue', 'update:query', 'update:selected', 'select', 'cancel', 'open', 'closed'])
const selection = ref(props.selected)
const search = ref(props.query)
const filter = ref()
const results = ref()
const active = ref(-1)
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
const filtered = computed(() => {
  const term = normalize(search.value.trim())
  return props.items.filter(item => item && typeof item === 'object' && (!term || normalize(item[props.codeKey]).includes(term) || normalize(item[props.labelKey]).includes(term)))
})
const header = computed(() => ({ [props.codeKey]: { label: props.codeLabel }, [props.labelKey]: { label: props.nameLabel } }))
watch(() => props.selected, value => {
  selection.value = value
  if (props.modelValue) active.value = filtered.value.findIndex(item => item[props.valueKey] === value && !item.disabled)
})
const dimension = value => typeof value === 'number' ? `${value}px` : value
const dimensions = computed(() => ({ '--ui-modal-width': dimension(props.width), '--wt-lov-height': dimension(props.height), '--wt-lov-code-width': props.codeWidth }))
watch(() => props.query, value => { search.value = value })
watch(filtered, () => { active.value = -1 })
watch(() => props.modelValue, visible => { if (visible) active.value = filtered.value.findIndex(item => item[props.valueKey] === selection.value && !item.disabled) }, { immediate: true })
watch(() => props.filterPosition, () => { if (props.modelValue) opened() })
function updateQuery(value) { search.value = value; emit('update:query', value) }
function cancel() { emit('cancel'); emit('update:modelValue', false) }
function choose(item) {
  if (props.disabled || item.disabled) return
  active.value = filtered.value.indexOf(item)
  selection.value = item[props.valueKey]
  emit('update:selected', selection.value)
  emit('select', item)
  if (props.closeOnSelect) emit('update:modelValue', false)
}
const buttons = () => [...(results.value?.querySelectorAll('button:not(:disabled)') ?? [])]
const searchElement = () => filter.value?.$el?.querySelector('input')
function opened() { nextTick(() => { (searchElement() ?? buttons()[0])?.focus() }) }
function keydown(event) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cancel(); return }
  const fromFilter = event.target === searchElement()
  const nodes = buttons()
  const current = nodes.indexOf(event.target)
  if (!fromFilter && current < 0) return
  if (event.key === 'Enter' && fromFilter) { event.preventDefault(); nodes[0]?.focus(); return }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) || (fromFilter && ['Home', 'End'].includes(event.key))) return
  event.preventDefault()
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? nodes.length - 1 : fromFilter ? (event.key === 'ArrowUp' ? nodes.length - 1 : 0) : Math.max(0, Math.min(nodes.length - 1, current + (event.key === 'ArrowUp' ? -1 : 1)))
  nodes[index]?.focus()
  nodes[index]?.scrollIntoView?.({ block: 'nearest' })
}
</script>

<template>
  <Modal :model-value="modelValue" :title="title" :closable="closable" :close-on-backdrop="false" centered class="wt-lov-modal" :style="dimensions"
    @update:model-value="!$event ? cancel() : emit('update:modelValue', true)" @open="emit('open')" @opened="opened" @closed="emit('closed')" @keydown="keydown">
    <div class="wt-lov" :data-filter-position="filterPosition">
      <div v-if="filterPosition !== 'external'" class="wt-lov-search" role="search">
        <Input ref="filter" :model-value="search" :aria-label="filterLabel" :placeholder="filterLabel" type="search" autocomplete="off" :disabled="disabled" @update:model-value="updateQuery" />
      </div>
      <div ref="results" class="wt-lov-results">
        <DataTable class="wt-lov-table" :data="filtered" :header="header" :show-id="codeKey === 'id' || labelKey === 'id'" :filter="false" :horizontal-borders="horizontalBorders" :vertical-borders="verticalBorders">
          <template #row="{ row: item, index }">
            <tr :key="item[valueKey] ?? index" :class="{ 'is-active': active === index, 'is-selected': selection != null && item[valueKey] === selection }" @click="choose(item)">
              <td><button type="button" :disabled="disabled || item.disabled" :aria-current="selection != null && item[valueKey] === selection ? 'true' : undefined" @focus="active = index">{{ item[codeKey] }}<span class="wt-lov-accessible-name"> {{ item[labelKey] }}</span></button></td>
              <td><slot name="item" :item="item" :active="active === index">{{ item[labelKey] }}</slot></td>
            </tr>
          </template>
          <template #empty><span role="status">{{ items.length ? noResultsText : emptyText }}</span></template>
        </DataTable>
      </div>
    </div>
    <template #footer><div class="wt-lov-footer"><slot name="footer" /><Button type="button" @click="cancel">{{ cancelLabel }}</Button></div></template>
  </Modal>
</template>

<style>
.wt-lov-modal > article > section { display:flex; min-height:0; }
.wt-lov { display:flex; flex-direction:column; gap:.5rem; width:100%; min-width:0; height:var(--wt-lov-height); max-height:calc(100dvh - 12rem); }
.wt-lov-search { flex:none; }
.wt-lov[data-filter-position=bottom] .wt-lov-search { order:1; }
.wt-lov-search .wt-field { margin:0; }
.wt-lov-results { flex:1; min-height:0; overflow:auto; }
.wt-lov-table table { width:100%; table-layout:fixed; }
.wt-lov-table th:first-child { width:min(var(--wt-lov-code-width),35%); }
.wt-lov-table th { position:sticky; top:0; z-index:1; background:var(--background); text-align:start; }
.wt-lov-table :is(th,td) { padding:.35rem .5rem; overflow-wrap:anywhere; }
.wt-lov-table td { cursor:pointer; }
.wt-lov-table tr:is(.is-active,:hover) td { background:var(--accent); color:var(--accent-foreground); }
.wt-lov-table table tbody tr:is(.is-active,.is-selected) > td { background:var(--primary); color:var(--primary-foreground); }
.wt-lov-table td button { width:100%; padding:0; border:0; color:inherit; background:transparent; font:inherit; text-align:start; cursor:pointer; }
.wt-lov-table td button:focus-visible { outline:1px solid var(--ring); outline-offset:2px; }
.wt-lov-table tr:has(button:disabled) { opacity:.5; }
.wt-lov-footer { display:flex; align-items:center; justify-content:flex-end; gap:.75rem; width:100%; }
.wt-lov-accessible-name { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
</style>
