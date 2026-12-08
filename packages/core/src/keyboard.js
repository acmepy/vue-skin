import { inject, onMounted, onScopeDispose, provide, toValue } from 'vue'

const contextKey = Symbol('VueSkin keyboard context')
const registries = new WeakMap()
const modalSelector = 'dialog[open], [role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"]'
const editableSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])'
const levels = { application: 0, screen: 1, modal: 2, selector: 3, control: 4 }

export function provideKeyboardContext(type, element) {
  provide(contextKey, { type, element })
}

export function useKeyboardShortcut(binding) {
  const context = inject(contextKey, null)
  let unregister
  onMounted(() => {
    const owner = toValue(binding.element)?.ownerDocument ?? document
    const registry = registries.get(owner) ?? createRegistry(owner)
    unregister = registry.register(binding, context)
  })
  onScopeDispose(() => unregister?.())
}

function createRegistry(owner) {
  const bindings = new Set()
  const running = new Set()
  const registry = {
    register(binding, context) {
      const entry = { binding, context }
      bindings.add(entry)
      if (bindings.size === 1) owner.addEventListener('keydown', dispatch)
      return () => {
        bindings.delete(entry)
        if (!bindings.size) {
          owner.removeEventListener('keydown', dispatch)
          registries.delete(owner)
        }
      }
    }
  }
  registries.set(owner, registry)

  function dispatch(event) {
    if (event.defaultPrevented || event.isComposing || event.repeat || !event.cancelable) return
    const target = event.target?.nodeType === 1 ? event.target : owner.activeElement
    const openModals = [...owner.querySelectorAll(modalSelector)]
    const nativeModals = openModals.filter(element => owner.defaultView?.CSS?.supports?.('selector(:modal)') && element.matches(':modal'))
    const activeModal = nativeModals.findLast(element => element.contains(target)) ?? nativeModals.at(-1) ??
      openModals.findLast(element => element.contains(target)) ?? openModals.at(-1)
    const keys = eventShortcuts(event)
    let chosen
    for (const entry of bindings) {
      const match = resolve(entry, target, activeModal, keys)
      if (match && (!chosen || match.priority > chosen.priority ||
          (match.priority === chosen.priority && match.keyIndex < chosen.keyIndex))) chosen = match
    }
    if (!chosen) return
    event.preventDefault()
    event.stopPropagation()
    if (running.has(chosen.entry)) return
    const result = chosen.entry.binding.run(event, chosen.action)
    if (result?.then) {
      running.add(chosen.entry)
      const release = () => running.delete(chosen.entry)
      Promise.resolve(result).then(release, release)
    }
  }
  return registry
}

function resolve(entry, target, modal, keys) {
  const { binding, context } = entry
  if (binding.enabled !== undefined && !toValue(binding.enabled)) return
  const anchor = toValue(binding.element)
  const scope = toValue(context?.element)
  if ((anchor && !anchor.isConnected) || (context && (!scope?.isConnected || !scope.contains(target)))) return
  const focused = anchor?.contains(target)
  if (binding.focusOnly && !focused) return
  const anchorModal = anchor?.closest(modalSelector)
  if ((modal && !modal.contains(anchor ?? scope ?? null)) || (anchorModal && !anchorModal.contains(target))) return
  if (!binding.allowEditable && target?.closest(editableSelector)) return
  const level = binding.focusOnly ? levels.control : Math.max(modal ? levels.modal : 0, levels[context?.type] ?? levels.screen)
  const priority = level * 2 + Number(Boolean(focused))
  for (const [keyIndex, key] of keys.entries()) {
    const action = binding.match ? binding.match(key) : normalizeShortcut(toValue(binding.key)) === key
    if (action) return { entry, action, priority, keyIndex }
  }
}

export function normalizeShortcut(shortcut) {
  if (!shortcut || typeof shortcut !== 'string') return
  const parts = shortcut.trim().toLowerCase().split('+')
  const modifiers = ['ctrl', 'alt', 'shift', 'meta']
  const prefix = new Set()
  while (parts.length > 1) {
    const modifier = parts[0] === 'control' ? 'ctrl' : parts[0]
    if (!modifiers.includes(modifier)) break
    prefix.add(modifier)
    parts.shift()
  }
  const key = parts.join('+')
  if (key) return [...modifiers.filter(modifier => prefix.has(modifier)), key].join('+')
}

function eventShortcuts(event) {
  const modifiers = [event.ctrlKey && 'ctrl', event.altKey && 'alt', event.shiftKey && 'shift', event.metaKey && 'meta'].filter(Boolean)
  const key = event.key.toLowerCase()
  const exact = [...modifiers, key].join('+')
  return event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey && key.length === 1
    ? [exact, key]
    : [exact]
}
