<script setup>
defineProps({ visible: Boolean, disabled: Boolean, controls: String })
defineEmits(['toggle'])
</script>

<template>
  <button type="button" class="bs-password-toggle" :disabled="disabled" :aria-controls="controls"
    :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'" :title="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
    @mousedown.prevent @click="$emit('toggle')">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      <path v-if="!visible" d="m3 3 18 18" />
    </svg>
  </button>
</template>

<style>
.bs-password-control { position:relative; }
.bs-password-control > input { padding-inline-end:3rem; }
.bs-password-control > label { padding-inline-end:3rem; }
.bs-password-control > input::-ms-reveal { display:none; }
button.bs-password-toggle { position:absolute; inset-inline-end:.25rem; top:50%; transform:translateY(-50%); z-index:5; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; width:2.5rem; min-height:2rem; margin:0; padding:.25rem; border:0; border-radius:.25rem; background:transparent; color:var(--bs-body-color); cursor:pointer; }
button.bs-password-toggle:hover:not(:disabled) { background:color-mix(in srgb,currentColor 8%,transparent); }
button.bs-password-toggle:focus-visible { outline:2px solid var(--bs-primary); outline-offset:-2px; }
button.bs-password-toggle:disabled { opacity:.5; cursor:default; }
button.bs-password-toggle-group { position:relative; inset:auto; top:auto; transform:none; align-self:stretch; min-height:2.5rem; border:1px solid var(--bs-border-color); border-radius:0; }
.bs-password-toggle svg { flex-shrink:0; }
.bs-password-control > input.is-invalid { padding-inline-end:4.5rem; background-position:right 3rem center; }
</style>
