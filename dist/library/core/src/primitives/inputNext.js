import { onMounted, onScopeDispose, toValue } from 'vue'
import { useKeyboardShortcut } from '../keyboard.js'

const modalSelector = 'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]'
const following = 4 // Node.DOCUMENT_POSITION_FOLLOWING
const fields = new Set()

/** A declared key (`true`/empty means Enter), or `false` when the input does not participate. */
export function normalizeNextKey(value) {
  if (value === true || value === '') return 'Enter'
  return typeof value === 'string' ? value : false
}

function available(element) {
  if (!element.isConnected || element.disabled || element.closest('[hidden], [inert]')) return false
  const view = element.ownerDocument.defaultView
  for (let parent = element; parent; parent = parent.parentElement) {
    const style = view.getComputedStyle(parent)
    if (style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility)) return false
  }
  return true
}

function nextField(element) {
  if (!element?.isConnected) return
  const modal = element.closest(modalSelector)
  const chain = [...fields]
    .filter(entry => normalizeNextKey(toValue(entry.key)) && entry.element.ownerDocument === element.ownerDocument &&
      entry.element.closest(modalSelector) === modal && available(entry.element))
    .map(entry => entry.element)
  chain.sort((a, b) => a.compareDocumentPosition(b) & following ? -1 : 1)
  const index = chain.indexOf(element)
  return index < 0 ? undefined : chain[index + 1]
}

/** Registers a control-level shortcut that validates the current input and advances the focus. */
export function useInputNextKey({ element, key, validate, disabled }) {
  let registered
  onMounted(() => {
    const current = toValue(element)
    if (current) fields.add(registered = { element: current, key })
  })
  onScopeDispose(() => fields.delete(registered))
  useKeyboardShortcut({
    key: () => normalizeNextKey(toValue(key)),
    element,
    focusOnly: true,
    allowEditable: true,
    enabled: () => !toValue(disabled) && Boolean(nextField(toValue(element))),
    run: async () => {
      const target = nextField(toValue(element))
      if (!target) return
      if (await validate?.() === false) return
      if (available(target)) target.focus()
    }
  })
}
