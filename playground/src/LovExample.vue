<script setup>
import { ref } from 'vue'
const open = ref(false)
const position = ref('bottom')
const query = ref('')
const selected = ref()
const selectedId = ref()
const items = [
  { id: 1, codigo: '001', nombre: 'Empresa Central' },
  { id: 2, codigo: '002', nombre: 'Distribuidora del Sur' },
  { id: 3, codigo: '003', nombre: 'Servicios de Asunción' },
  { id: 4, codigo: '004', nombre: 'Empresa inactiva', disabled: true }
]
</script>
<template>
  <UiCard title="LOV · Consulta de empresas">
    <UiSelect v-model="position" label="Ubicación del filtro" :options="[{ value: 'top', label: 'Arriba' }, { value: 'bottom', label: 'Abajo' }, { value: 'external', label: 'Fuera del modal' }]" />
    <UiInput v-if="position === 'external'" v-model="query" label="Filtro externo" />
    <UiButton @click="open = true">Consultar empresas</UiButton>
    <p v-if="selected" role="status">Seleccionada: {{ selected.codigo }} · {{ selected.nombre }}</p>
    <UiLov v-model="open" v-model:query="query" v-model:selected="selectedId" title="MEMO DEFINICIÓN DE EMPRESAS" :items="items" :filter-position="position" :closable="false" @select="selected = $event" />
  </UiCard>
</template>
