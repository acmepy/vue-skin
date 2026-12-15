<script setup>
import { ref } from 'vue'

const local = ref('')
const remote = ref('')
const amount = ref('')
const cities = [
  { label: 'Asunción', value: 'ASU' },
  { label: 'Ciudad del Este', value: 'CDE' },
  { label: 'Encarnación', value: 'ENC' }
]
const departments = {
  endpoint: import.meta.env.BASE_URL + 'input-values.json',
  title: 'Seleccionar departamento',
  width: 480,
  shortcut: 'F4'
}
</script>

<template>
  <UiCard title="Lista de valores">
    <UiInputLookup v-model="local" label="Ciudad:" label-position="inline" :values="cities" help="Etiqueta y campo en la misma fila." />
    <UiInputGroup v-model="amount" label="Monto:" label-position="inline" prefix="$" />
    <UiInputLookup v-model="local" label="Código de ciudad" :values="{ data: cities, title: 'Seleccionar ciudad', width: '36rem', height: 320 }"
      help="Abre con Alt + ↓ o con el botón. Filtra por nombre o código." />
    <UiInputLookup v-model="remote" label="Código de departamento" code-width="40%" :values="departments"
      help="Abre con F4 o con el botón. La lista se carga desde un endpoint JSON." />
  </UiCard>
</template>
