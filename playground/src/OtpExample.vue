<script setup>
import { ref } from 'vue'
import { UiOtpVerification } from '@vue-skin/layouts'
const plain = ref('123456')
const grouped = ref('')
const alpha = ref('A1B2C3')
const secret = ref('123456')
const verification = ref('')
const result = ref('')
</script>
<template>
  <UiCard title="Input OTP">
    <UiInputOtp v-model="plain" label="Secuencia continua" help="Escribe o pega un código completo. Conserva los ceros iniciales." />
    <UiInputOtp v-model="grouped" label="Grupos con delimitador" :group-size="2" separator="-" help="También admite pegar 12-34-56." />
    <UiInputOtp model-value="123456" label="Deshabilitado" disabled :group-size="3" />
    <UiInputOtp v-model="secret" label="Contraseña" password />
    <UiInputOtp model-value="000000" label="Código incorrecto" error="El código es incorrecto. Inténtalo de nuevo." :group-size="3" />
    <UiInputOtp v-model="alpha" label="Alfanumérico" mode="alphanumeric" :group-size="3" />
    <p>El modelo contiene el código sin separadores. El modo predeterminado admite solo números.</p>
    <h3>Formulario de verificación</h3>
    <UiLink href="?layout=otp-verification">Abrir pantalla de verificación independiente</UiLink>
    <UiOtpVerification v-model="verification" :full-height="false" @submit="result = 'Código enviado para verificar.'" @resend="result = 'Conecta el reenvío con tu aplicación.'">
      <template #footer><p v-if="result" role="status" class="otp-example-result">{{ result }}</p></template>
    </UiOtpVerification>
  </UiCard>
</template>

<style>
.otp-example-result { margin:.75rem 0 0; }
</style>
