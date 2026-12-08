<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { UiIcon } from './icon.js'
import { isInputValue } from './inputValues.js'

const props = defineProps({
  modal: { type: [Object, Function], required: true },
  modelValue: Boolean,
  selected: [String, Number],
  options: Object
})
const emit = defineEmits(['update:modelValue', 'select', 'load', 'open', 'closed'])
const mobile = ref(false)
const list = ref()
const searchInput = ref()
const search = ref('')
const result = ref([])
const pending = ref(false)
const failed = ref(false)
let query

function updateViewport() { mobile.value = query.matches }
onMounted(() => {
  query = window.matchMedia?.('(width < 768px)')
  if (!query) return
  updateViewport()
  query.addEventListener('change', updateViewport)
})
onBeforeUnmount(() => query?.removeEventListener('change', updateViewport))

const choices = computed(() => {
  const data = Array.isArray(props.options?.data) ? props.options.data : result.value
  return data.filter(isInputValue)
})
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
const searchTerm = computed(() => normalize(search.value.trim()))
const filteredChoices = computed(() => {
  const term = searchTerm.value
  return term ? choices.value.filter(({ label, value }) => normalize(label).includes(term) || normalize(value).includes(term)) : choices.value
})

watch([() => props.modelValue, () => props.options?.data, () => props.options?.endpoint], async ([visible, data, endpoint], _, onCleanup) => {
  result.value = []
  pending.value = false
  failed.value = false
  if (!visible || Array.isArray(data) || !endpoint) return
  const request = new AbortController()
  onCleanup(() => request.abort())
  pending.value = true
  try {
    const response = await fetch(endpoint, { signal: request.signal })
    if (!response.ok) throw new Error('No se pudo cargar la lista')
    const values = await response.json()
    if (!Array.isArray(values)) throw new TypeError('Se esperaba una lista')
    if (!request.signal.aborted) {
      result.value = values
      emit('load', values)
    }
  } catch {
    if (!request.signal.aborted) failed.value = true
  } finally {
    if (!request.signal.aborted) pending.value = false
  }
}, { immediate: true })

function dimension(value) { return typeof value === 'number' ? `${value}px` : value }
const dimensions = computed(() => ({
  '--ui-values-width': dimension(props.options?.width),
  '--ui-values-height': dimension(props.options?.height)
}))
const buttons = () => [...(list.value?.querySelectorAll('button:not(:disabled)') ?? [])]
function focusResults() { (buttons()[0] ?? searchInput.value)?.focus() }
function onOpened() { searchInput.value?.focus() }
function onClosed() {
  search.value = ''
  emit('closed')
}
function onKeydown(event) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.target === searchInput.value) {
    if (event.key === 'Enter') {
      event.preventDefault()
      focusResults()
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const options = buttons()
      const target = event.key === 'ArrowDown' ? options[0] : options.at(-1)
      if (target) {
        event.preventDefault()
        target.focus()
      }
    }
    return
  }
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const options = buttons()
  const index = options.indexOf(event.target)
  if (index < 0) return
  event.preventDefault()
  const last = options.length - 1
  if (event.key === 'Home') options[0].focus()
  else if (event.key === 'End') options[last].focus()
  else if (event.key === 'ArrowUp') (options[index - 1] ?? searchInput.value)?.focus()
  else options[Math.min(last, index + 1)].focus()
}
</script>

<template>
  <component :is="modal" class="ui-input-values-modal" :style="dimensions" :close-on-backdrop="false"
    :model-value="modelValue" :title="options?.title || 'Lista de valores'" :size="mobile ? 'fullscreen' : undefined" centered
    @update:model-value="emit('update:modelValue', $event)" @open="emit('open')" @opened="onOpened" @closed="onClosed">
    <div class="ui-input-values" @keydown="onKeydown">
      <div class="ui-input-values-search-group" role="search" aria-label="Lista de valores">
        <input ref="searchInput" v-model="search" class="ui-input-values-search" type="text" inputmode="search"
          autocomplete="off" aria-label="Filtrar valores" placeholder="Filtrar valores…" />
        <button type="button" class="ui-input-values-search-button" aria-label="Buscar" title="Buscar" @click="focusResults">
          <UiIcon name="mdi:magnify" size="md" />
        </button>
      </div>
      <div class="ui-input-values-results">
        <p v-if="pending" role="status">Cargando valores…</p>
        <p v-else-if="failed" role="alert">No se pudo cargar la lista de valores.</p>
        <p v-else-if="!choices.length" role="status">No hay valores disponibles.</p>
        <p v-else-if="!filteredChoices.length" role="status">No hay valores que coincidan con la búsqueda.</p>
        <template v-else>
          <div class="ui-input-values-header">
            <span>Descripción</span>
            <span>Clave</span>
          </div>
          <ul ref="list" aria-label="Valores disponibles">
            <li v-for="(option, index) in filteredChoices" :key="index">
              <button type="button" :disabled="option.disabled" :aria-current="option.value === selected ? 'true' : undefined"
                @click="emit('select', option)">
                <span class="ui-input-values-label">{{ option.label }}</span>
                <span class="ui-input-values-key">{{ option.value }}</span>
              </button>
            </li>
          </ul>
        </template>
      </div>
    </div>
  </component>
</template>

<style>
.ui-input-values-modal .modal-body,
.ui-input-values-modal > article > section {
  display: flex;
  flex: 1;
  min-height: 0;
}
.ui-input-values { display: flex; flex: 1; flex-direction: column; gap: .5rem; min-height: 0; min-width: 0; }
.ui-input-values-search-group {
  display: flex;
  --ui-values-search-border: var(--bs-border-color, var(--border, currentColor));
  --ui-values-search-radius: var(--bs-border-radius, var(--radius, .25rem));
}
.ui-input-values input.ui-input-values-search,
.ui-input-values button.ui-input-values-search-button {
  min-height: 2rem;
  padding: .35em .65em;
  border: 1px solid var(--ui-values-search-border);
  border-radius: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}
.ui-input-values input.ui-input-values-search {
  flex: 1;
  min-width: 0;
  border-start-start-radius: var(--ui-values-search-radius);
  border-end-start-radius: var(--ui-values-search-radius);
}
.ui-input-values button.ui-input-values-search-button {
  display: grid;
  place-items: center;
  height: auto;
  border-inline-start: 0;
  border-start-end-radius: var(--ui-values-search-radius);
  border-end-end-radius: var(--ui-values-search-radius);
  cursor: pointer;
}
.ui-input-values button.ui-input-values-search-button:hover { background-color: color-mix(in srgb, currentColor 8%, transparent); }
.ui-input-values-search:focus-visible,
.ui-input-values-search-button:focus-visible {
  outline: 2px solid var(--bs-primary, var(--ring, currentColor));
  outline-offset: -2px;
}
.ui-input-values-results { min-height: 0; overflow: auto; }
.ui-input-values ul { margin: 0; padding: 0; list-style: none; }
.ui-input-values-header,
.ui-input-values li > button {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  align-items: baseline;
  gap: .75em;
  padding: .45em .65em;
  overflow-wrap: anywhere;
}
.ui-input-values-header {
  position: sticky;
  top: 0;
  z-index: 1;
  border-block-end: 1px solid var(--bs-border-color, var(--border, currentColor));
  background: var(--bs-modal-bg, var(--background, Canvas));
  font-weight: 600;
}
.ui-input-values-header > :last-child { text-align: end; }
.ui-input-values li > button {
  width: 100%;
  height: auto;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  white-space: normal;
  cursor: pointer;
}
.ui-input-values-key { font-size: .875em; font-variant-numeric: tabular-nums; text-align: end; }
.ui-input-values li > button:hover:not(:disabled),
.ui-input-values li > button[aria-current="true"] { background: color-mix(in srgb, currentColor 12%, transparent); }
.ui-input-values li > button:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
.ui-input-values li > button:disabled { opacity: .55; cursor: default; }
@media (width >= 768px) {
  .ui-input-values-modal .modal-dialog { --bs-modal-width: var(--ui-values-width, 500px); }
  .ui-input-values-modal .modal-content,
  .ui-input-values-modal:not(.wt-modal) > article {
    height: var(--ui-values-height, auto);
    max-height: calc(100dvh - 2rem);
  }
  .ui-input-values-modal:not(.wt-modal) > article {
    width: var(--ui-values-width, 100%);
    max-width: min(var(--ui-values-width, 32rem), calc(100vw - 2rem));
  }
  dialog.ui-input-values-modal.wt-modal {
    --ui-modal-width: var(--ui-values-width, 32rem);
    height: var(--ui-values-height, auto);
  }
}
@media (width < 768px) {
  dialog.ui-input-values-modal { padding: 0; }
  dialog.ui-input-values-modal:not(.wt-modal) > article { border-radius: 0; }
}
</style>
