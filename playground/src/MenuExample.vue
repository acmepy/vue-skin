<script setup>
import { inject, ref } from 'vue'

const uiDialog = inject('uiDialog')
const selected = ref()
const cityCode = ref('')
const cities = [
  { value: 'ASU', label: 'Asunción' },
  { value: 'ENC', label: 'Encarnación' }
]
const items = [
  { id: 'new', label: 'Nuevo', icon: 'mdi:plus', shortcut: 'Ctrl+N' },
  { id: 'open', label: 'Abrir…', shortcut: 'Ctrl+O' },
  { id: 'recent', label: 'Archivos recientes', children: [
    { id: 'budget', label: 'Presupuesto.xlsx' },
    { id: 'report', label: 'Informe mensual.pdf' },
    { id: 'inventory', label: 'Inventario.csv' }
  ] },
  { id: 'file-divider', divider: true },
  { id: 'save', label: 'Guardar', shortcut: 'Ctrl+S' },
  { id: 'save-as', label: 'Guardar como…', shortcut: 'Ctrl+Shift+S' },
  { id: 'duplicate', label: 'Duplicar' },
  { id: 'export', label: 'Exportar', children: [
    { id: 'pdf', label: 'PDF' },
    { id: 'data', label: 'Datos', children: [
      { id: 'csv', label: 'CSV', shortcut: 'F9' },
      { id: 'xlsx', label: 'Excel' },
      { id: 'json', label: 'JSON' }
    ] }
  ] },
  { id: 'print-divider', divider: true },
  { id: 'preview', label: 'Vista previa' },
  { id: 'print', label: 'Imprimir', disabled: true },
  { id: 'close-divider', divider: true },
  { id: 'close', label: 'Cerrar archivo' }
]

const editItems = [
  { id: 'undo', label: 'Deshacer', shortcut: 'Ctrl+Z' },
  { id: 'redo', label: 'Rehacer', shortcut: 'Ctrl+Y' },
  { id: 'edit-divider', divider: true },
  { id: 'cut', label: 'Cortar', shortcut: 'Ctrl+X' },
  { id: 'copy', label: 'Copiar', shortcut: 'Ctrl+C' },
  { id: 'paste', label: 'Pegar', shortcut: 'Ctrl+V' }
]

const viewItems = [
  { id: 'zoom', label: 'Zoom', children: [
    { id: 'zoom-in', label: 'Acercar' },
    { id: 'zoom-out', label: 'Alejar' },
    { id: 'zoom-reset', label: 'Tamaño real' }
  ] },
  { id: 'view-divider', divider: true },
  { id: 'fullscreen', label: 'Pantalla completa', shortcut: 'F11' }
]

function select(item) {
  selected.value = item
  if (item.id === 'csv') {
    uiDialog.info('Seleccionaste CSV como formato de exportación.', 'Exportar a CSV')
  } else if (item.id === 'save-as') {
    uiDialog.info('Se ejecutó la acción Guardar como.', 'Guardar como…')
  }
}
</script>

<template>
  <UiCard title="Menú de acciones">
    <div class="menu-example-bar">
      <UiMenu label="Archivo" shortcut="Alt+A" :items="items" @select="select" />
      <UiMenu label="Editar" :items="editItems" @select="select" />
      <UiMenu label="Ver" :items="viewItems" @select="select" />
    </div>
    <p v-if="selected" role="status">Acción seleccionada · {{ selected.label }}</p>
    <p>Con el foco en Código de ciudad, F9 abre la lista de ciudades. Con el foco en Archivo, abre el diálogo de CSV.</p>
    <UiInputLookup v-model="cityCode" label="Código de ciudad" :values="cities" key-lov="F9" />
  </UiCard>
</template>

<style scoped>
.menu-example-bar { display: flex; flex-wrap: wrap; gap: .25rem; }
.menu-example-bar :deep(.bs-menu > .btn) {
  --bs-btn-border-color: transparent;
  --bs-btn-hover-border-color: transparent;
  --bs-btn-active-border-color: transparent;
}
</style>
