<script setup>
import { ref } from 'vue'

const selected = ref()
const items = [
  { id: 'ventas', label: 'Ventas', expanded: true, children: [
    { id: 'pedidos', label: 'Pedidos', icon: 'mdi:pencil' },
    { id: 'ventas-divider', divider: true },
    { id: 'clientes', label: 'Clientes', children: [
      { id: 'clientes-listado', label: 'Listado de clientes' },
      { id: 'clientes-cuentas', label: 'Cuentas corrientes' }
    ] },
    { id: 'facturas', label: 'Facturas' },
    { id: 'devoluciones', label: 'Devoluciones' }
  ] },
  { id: 'main-divider', divider: true },
  { id: 'inventario', label: 'Inventario', icon: 'mdi:home', children: [
    { id: 'productos', label: 'Productos' },
    { id: 'depositos', label: 'Depósitos', children: [
      { id: 'depositos-stock', label: 'Stock por depósito' },
      { id: 'depositos-transferencias', label: 'Transferencias' }
    ] },
    { id: 'movimientos', label: 'Movimientos' },
    { id: 'ajustes', label: 'Ajustes de stock' }
  ] }
]
</script>

<template>
  <UiCard title="Árbol vertical">
    <UiTreeView v-model="selected" :items="items" label="Secciones" />
  </UiCard>
  <UiCard title="Menú horizontal">
    <UiTreeView v-model="selected" :items="items" orientation="horizontal" label="Menú" />
  </UiCard>
</template>
