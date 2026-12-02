<script setup>
import { ref } from 'vue'
defineOptions({ inheritAttrs: false })
const props = defineProps({
  modelValue: { type: String, default: '' }, title: { type: String, default: 'Verifica tu acceso' },
  description: { type: String, default: 'Ingresa el código de verificación que te enviamos.' },
  label: { type: String, default: 'Código de verificación' }, submitLabel: { type: String, default: 'Verificar' },
  resendLabel: { type: String, default: 'Reenviar código' }, length: { type: Number, default: 6 },
  groupSize: { type: Number, default: 3 }, separator: { type: String, default: '-' },
  mode: { type: String, default: 'numeric' }, password: Boolean, error: [String, Boolean], validator: Function,
  disabled: Boolean, loading: Boolean, fullHeight: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue', 'submit', 'resend'])
const otp = ref()
const submitting = ref(false)
async function submit() {
  if (props.disabled || props.loading || submitting.value) return
  submitting.value = true
  try { if (await otp.value.validate()) emit('submit', props.modelValue) }
  finally { submitting.value = false }
}
</script>

<template>
  <main class="ui-otp-verification" :class="{ 'ui-otp-verification-full': fullHeight }">
    <form v-bind="$attrs" class="ui-otp-verification-form" @submit.prevent="submit">
      <UiCard :title="title">
        <p>{{ description }}</p>
        <UiInputOtp ref="otp" :model-value="modelValue" name="code" :label="label" :length="length" :group-size="groupSize" :separator="separator" :mode="mode" :password="password" :error="error" :validator="validator" required :disabled="disabled || loading || submitting" @update:model-value="emit('update:modelValue', $event)" />
        <template #footer>
          <div class="ui-otp-verification-actions">
            <UiButton type="button" variant="outline-secondary" size="sm" :disabled="disabled || loading || submitting" @click="emit('resend')">{{ resendLabel }}</UiButton>
            <UiButton type="submit" :loading="loading || submitting" :disabled="disabled">{{ submitLabel }}</UiButton>
          </div>
          <slot name="footer" />
        </template>
      </UiCard>
    </form>
  </main>
</template>

<style>
.ui-otp-verification { display:grid; place-items:center; padding:1rem; }
.ui-otp-verification-full { min-height:100dvh; }
.ui-otp-verification-form { width:min(100%,26rem); min-width:0; }
.ui-otp-verification-actions { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:.75rem; width:100%; }
</style>
