import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export const inputOtpProps = {
  modelValue: { type: String, default: '' }, id: String, name: String,
  label: String, help: String, tooltip: String, error: [String, Boolean], validator: Function,
  length: { type: Number, default: 6 }, groupSize: { type: Number, default: 0 },
  separator: { type: String, default: '-' }, mode: { type: String, default: 'numeric', validator: value => ['numeric', 'alphanumeric'].includes(value) },
  password: Boolean, disabled: Boolean, readonly: Boolean, required: Boolean,
  autocomplete: { type: String, default: 'one-time-code' }
}

export function useInputOtp(props, emit) {
  const input = ref()
  const focused = ref(false)
  const active = ref(0)
  const size = computed(() => Number.isFinite(props.length) ? Math.max(1, Math.min(64, Math.floor(props.length))) : 6)
  const pattern = computed(() => props.mode === 'alphanumeric' ? '[A-Za-z0-9]+' : '[0-9]+')
  const value = ref(props.modelValue)
  const validationError = ref('')
  const displayedError = computed(() => props.error || validationError.value)
  let run = 0
  let form
  const initialValue = props.modelValue
  function reset() { nextTick(() => { commit(initialValue, new Event('input'), 0) }) }
  onMounted(() => { form = input.value?.form; form?.addEventListener('reset', reset) })
  onBeforeUnmount(() => { run++; form?.removeEventListener('reset', reset) })
  watch(() => props.modelValue, code => { value.value = code; validationError.value = ''; run++ })
  const slots = computed(() => Array.from({ length: size.value }, (_, index) => ({ index, character: value.value[index] ? (props.password ? '•' : value.value[index]) : '', separator: index > 0 && props.groupSize > 0 && index % Math.floor(props.groupSize) === 0 })))
  function selection() { active.value = Math.min(input.value?.selectionStart ?? 0, size.value - 1) }
  function click(event) {
    const cells = input.value.parentElement.querySelectorAll('[data-otp-slot]')
    const index = [...cells].findIndex(cell => { const rect = cell.getBoundingClientRect(); return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom })
    if (index >= 0) { const start = Math.min(index, value.value.length); input.value.setSelectionRange(start, start) }
    selection()
  }
  function commit(code, event, cursor) {
    value.value = code
    validationError.value = ''
    run++
    emit('update:modelValue', code)
    emit('input', event)
    nextTick(() => { if (cursor != null) input.value?.setSelectionRange(cursor, cursor); selection() })
  }
  function normalize(text) { return props.separator ? text.split(props.separator).join('') : text }
  function accepted(text) { return !text || new RegExp('^' + pattern.value + '$').test(text) }
  function insert(text, event) {
    if (props.disabled || props.readonly) return
    text = normalize(text)
    if (!accepted(text)) return
    const start = input.value.selectionStart ?? value.value.length
    const end = input.value.selectionEnd ?? start
    const code = (value.value.slice(0, start) + text + value.value.slice(end > start ? end : start + text.length)).slice(0, size.value)
    commit(code, event, Math.min(start + text.length, size.value))
  }
  function beforeInput(event) {
    if (event.inputType === 'insertText' && event.data && !event.isComposing) { event.preventDefault(); insert(event.data, event) }
  }
  function paste(event) { event.preventDefault(); insert(event.clipboardData?.getData('text') || '', event) }
  function update(event) {
    if (event.isComposing) return
    const code = normalize(event.target.value)
    if (props.disabled || props.readonly || !accepted(code)) { event.target.value = value.value; return }
    commit(code.slice(0, size.value), event)
  }
  async function validate() {
    const current = ++run
    let message = ''
    if ((props.required || value.value) && (value.value.length !== size.value || !accepted(value.value))) message = 'Ingrese el código completo.'
    else if (props.validator) {
      try { const result = await props.validator(value.value); message = result === false ? 'Código inválido' : typeof result === 'string' ? result : '' }
      catch (error) { message = error?.message || 'Código inválido' }
    }
    if (current === run) validationError.value = message
    return !props.error && !message && current === run
  }
  function focus(event) { focused.value = true; selection(); emit('focus', event) }
  function blur(event) { focused.value = false; validate(); emit('blur', event) }
  return { input, focused, active, size, pattern, value, slots, displayedError, selection, click, beforeInput, paste, update, validate, focus, blur }
}
