<script setup>
import { inputOtpProps, useInputOtp } from '../../../core/src/index.js'
import FormField from './FormField.vue'
defineOptions({ inheritAttrs: false })
const props = defineProps(inputOtpProps)
const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur'])
const { input, focused, active, size, pattern, value, slots, displayedError, selection, click, beforeInput, paste, update, validate, focus, blur } = useInputOtp(props, emit)
defineExpose({ validate, focus: () => input.value?.focus() })
</script>

<template>
  <FormField :id="id" :label="label" :help="help" :tooltip="tooltip" :error="displayedError" v-slot="field">
    <div class="ks-otp" :class="{ 'is-disabled': disabled, 'is-invalid': displayedError }">
      <input ref="input" v-bind="$attrs" :id="field.inputId" :value="value" :type="password ? 'password' : 'text'"
        :name="name" :maxlength="size" :minlength="required ? size : undefined" :pattern="pattern"
        :inputmode="mode === 'numeric' ? 'numeric' : 'text'" :autocomplete="autocomplete" :disabled="disabled" :readonly="readonly"
        :required="required" :aria-label="!label && !$attrs['aria-label'] && !$attrs['aria-labelledby'] ? 'Código de verificación' : $attrs['aria-label']"
        :aria-invalid="displayedError ? 'true' : undefined" :aria-describedby="field.describedBy" spellcheck="false"
        @beforeinput="beforeInput" @paste="paste" @input="update" @compositionend="update" @select="selection" @keyup="selection" @click="click"
        @focus="focus" @blur="blur" @change="emit('change', $event)" />
      <div class="ks-otp-slots" aria-hidden="true">
        <template v-for="slot in slots" :key="slot.index">
          <span v-if="slot.separator" class="ks-otp-separator">{{ separator }}</span>
          <span class="ks-otp-slot" data-otp-slot :class="{ 'is-active': focused && active === slot.index }">{{ slot.character }}<i v-if="focused && active === slot.index && !slot.character" /></span>
        </template>
      </div>
    </div>
  </FormField>
</template>

<style>
.ks-otp { position:relative; display:inline-block; max-width:100%; }
.ks-field .ks-otp > input { position:absolute; inset:0; z-index:1; width:100%; height:100%; min-height:0; box-sizing:border-box; margin:0; padding:0; border:0; opacity:0; cursor:text; }
.ks-otp-slots { display:flex; align-items:center; flex-wrap:wrap; gap:.25rem; }
.ks-otp-slot { box-sizing:border-box; position:relative; display:grid; place-items:center; width:clamp(1.8rem,8vw,2.75rem); height:3rem; border:1px solid var(--border); border-radius:.35rem; background:var(--background); color:var(--foreground); font:1.25rem ui-monospace,monospace; }
.ks-otp-slot.is-active { outline:2px solid var(--ring); outline-offset:1px; }
.ks-otp.is-invalid .ks-otp-slot { border-color:var(--destructive, #dc3545); }
.ks-otp.is-invalid .ks-otp-slot.is-active { outline-color:var(--destructive, #dc3545); }
.ks-otp.is-disabled { opacity:.5; }
.ks-otp.is-disabled > input { cursor:not-allowed; }
.ks-otp-separator { padding-inline:.2rem; color:var(--foreground); }
.ks-otp-slot i { width:1px; height:1.25rem; background:currentColor; }
@media(forced-colors:active) { .ks-otp-slot { border-color:ButtonText; } .ks-otp-slot.is-active { outline-color:Highlight; } }
</style>

