import { computed, nextTick, ref, useId, watch } from 'vue'

export function isInputValue(option) {
  return option && typeof option.label === 'string' &&
    (typeof option.value === 'string' || Number.isFinite(option.value))
}

export function useInputValues(props, emit, validateSelection) {
  const id = useId() + '-values'
  const open = ref(false)
  const mounted = ref(false)
  const options = computed(() => {
    if (Array.isArray(props.values)) return { data: props.values }
    if (typeof props.values === 'string') return { endpoint: props.values }
    return props.values
  })
  const available = computed(() => props.type !== 'password' &&
    (Array.isArray(options.value?.data) || Boolean(options.value?.endpoint)))
  const disabled = computed(() => props.disabled || props.readonly)
  const shortcut = computed(() => props.keyLov ?? options.value?.shortcut ?? 'Alt+ArrowDown')
  const showButton = computed(() => available.value && options.value?.showButton !== false)
  let opener
  let modalActive = false

  function show(event) {
    if (!available.value || disabled.value || mounted.value) return
    opener = event.currentTarget
    mounted.value = true
    open.value = true
  }

  function onKeydown(event) {
    if (!available.value || disabled.value || mounted.value || event.defaultPrevented ||
        event.repeat || event.isComposing || event.ctrlKey || event.metaKey ||
        (event.shiftKey && (event.altKey || event.key.length !== 1))) return
    const pressed = event.altKey ? 'Alt+' + event.key : event.key
    if (pressed !== shortcut.value) return
    event.preventDefault()
    event.stopPropagation()
    show(event)
  }

  function select(option) {
    if (!open.value || !available.value || disabled.value) return
    const value = props.type === 'number' && option.value !== '' ? Number(option.value) : option.value
    if (typeof value === 'number' && !Number.isFinite(value)) return
    emit('update:modelValue', value)
    emit('select', option)
    open.value = false
    validateSelection()
  }

  function restoreFocus() {
    if (open.value) return
    modalActive = false
    mounted.value = false
    const element = opener
    opener = undefined
    nextTick(() => { if (!open.value) element?.focus() })
  }

  watch([available, disabled], ([active, blocked]) => {
    if (!active || blocked) open.value = false
  })
  watch(open, visible => { if (!visible && !modalActive) restoreFocus() }, { flush: 'sync' })

  return {
    id, open, mounted, options, available, disabled, shortcut, showButton, show, onKeydown, select, restoreFocus,
    onOpen: () => { modalActive = true }
  }
}
