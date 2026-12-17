import { ref } from 'vue'
import { useKeyboardShortcut } from '../keyboard.js'

export function useButtonShortcut(props) {
  const button = ref()
  const element = () => button.value?.$el ?? button.value
  useKeyboardShortcut({
    key: () => props.shortcut,
    element,
    enabled: () => {
      const target = element()
      if (!props.shortcut || !target || props.disabled || props.loading || target.matches(':disabled') || target.closest('[hidden], [inert]')) return false
      for (let parent = target; parent; parent = parent.parentElement) {
        const style = target.ownerDocument.defaultView.getComputedStyle(parent)
        if (style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility)) return false
      }
      return true
    },
    run: () => element()?.click()
  })
  return button
}

export function useLinkShortcut(props) {
  const link = ref()
  const element = () => link.value?.$el ?? link.value
  useKeyboardShortcut({
    key: () => props.shortcut,
    element,
    enabled: () => {
      const target = element()
      if (!props.shortcut || !target || props.disabled || target.matches(':disabled') || target.closest('[hidden], [inert]')) return false
      for (let parent = target; parent; parent = parent.parentElement) {
        const style = target.ownerDocument.defaultView.getComputedStyle(parent)
        if (style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility)) return false
      }
      return true
    },
    run: () => element()?.click()
  })
  return link
}
