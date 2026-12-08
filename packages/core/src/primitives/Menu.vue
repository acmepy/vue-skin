<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import MenuItems from './MenuItems.vue'

const props = defineProps({
  label: { type: String, default: 'Menú' },
  items: { type: Array, default: () => [] },
  disabled: Boolean,
  trigger: [String, Object, Function],
  triggerClass: String
})
const emit = defineEmits(['select'])
const root = ref()
const button = ref()
const triggerElement = () => button.value?.$el ?? button.value
const topLayer = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function'
const menu = ref()
const visible = ref(false)
const id = useId()

function close(restoreFocus = false) {
  visible.value = false
  if (restoreFocus) triggerElement()?.focus()
}
function outside(event) {
  if (!root.value?.contains(event.target)) close()
}
watch(visible, value => listen(value ? 'addEventListener' : 'removeEventListener'))
function listen(method) {
  document[method]('pointerdown', outside)
  window[method]('resize', position)
  window[method]('scroll', position, true)
}
function position() {
  const panel = menu.value?.list
  if (!topLayer || !panel?.matches(':popover-open')) return
  const anchor = triggerElement().getBoundingClientRect()
  const { width, height } = panel.getBoundingClientRect()
  const left = getComputedStyle(panel).direction === 'rtl' ? anchor.right - width : anchor.left
  panel.style.left = Math.max(4, Math.min(left, window.innerWidth - width - 4)) + 'px'
  const top = anchor.bottom + height > window.innerHeight && anchor.top > window.innerHeight - anchor.bottom
    ? anchor.top - height
    : anchor.bottom
  panel.style.top = Math.max(4, top) + 'px'
}
watch(() => props.disabled, value => { if (value) close() })
onMounted(() => document.addEventListener('keydown', outsideShortcut))
onBeforeUnmount(() => {
  listen('removeEventListener')
  document.removeEventListener('keydown', outsideShortcut)
})

async function open(last = false) {
  if (props.disabled) return
  visible.value = true
  await nextTick()
  const panel = menu.value?.list
  if (topLayer && panel && !panel.matches(':popover-open')) panel.showPopover()
  position()
  if (last) menu.value?.focusLast()
  else menu.value?.focusFirst()
}
function select(item) {
  if (visible.value) close(true)
  emit('select', item)
}
function findShortcut(items, shortcut) {
  for (const item of items) {
    if (item.disabled || item.divider) continue
    const match = item.children?.length
      ? findShortcut(item.children, shortcut)
      : item.shortcut?.toLowerCase() === shortcut ? item : undefined
    if (match) return match
  }
}
function shortcut(event) {
  if (props.disabled || event.defaultPrevented || event.isComposing || event.repeat) return
  const key = [event.ctrlKey && 'ctrl', event.altKey && 'alt', event.shiftKey && 'shift', event.metaKey && 'meta', event.key]
    .filter(Boolean).join('+').toLowerCase()
  const item = findShortcut(props.items, key)
  if (!item) return
  event.preventDefault()
  event.stopPropagation()
  select(item)
  if (item.href) window.location.assign(item.href)
}
function outsideShortcut(event) {
  if (root.value?.contains(event.target)) return
  if (event.target instanceof Element &&
      event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], dialog')) return
  shortcut(event)
}
</script>

<template>
  <div ref="root" class="ui-menu" @keydown.capture="shortcut" @focusout="outside({ target: $event.relatedTarget })">
    <component :is="trigger || 'button'" :id="id + '-trigger'" ref="button"
      class="ui-menu-trigger" :class="triggerClass" :variant="trigger ? 'ghost' : undefined" type="button"
      aria-haspopup="menu" :aria-expanded="visible" :aria-controls="visible ? id + '-menu' : undefined" :disabled="disabled"
      @click="visible ? close() : open()" @keydown.down.prevent="open()" @keydown.up.prevent="open(true)">{{ label }}<span v-if="trigger" aria-hidden="true">▾</span></component>
    <MenuItems v-if="visible" :id="id + '-menu'" ref="menu" :labelledby="id + '-trigger'" :items="items" :top-layer="topLayer"
      @select="select" @dismiss="close(true)" />
  </div>
</template>

<style>
.ui-menu { position: relative; display: inline-block; }
.ui-menu-trigger { display: inline-flex; align-items: center; gap: .4em; }
.ui-menu-list {
  position: absolute;
  z-index: 1000;
  inset-block-start: 100%;
  inset-inline-start: 0;
  inline-size: max-content;
  min-inline-size: 10rem;
  max-inline-size: calc(100vw - 8px);
  margin: 0;
  padding: .35rem 0;
  list-style: none;
  color: var(--ui-menu-fg, var(--popover-foreground, var(--foreground, CanvasText)));
  background: var(--ui-menu-bg, var(--popover, var(--background, Canvas)));
  border: 1px solid var(--ui-menu-border, var(--border, GrayText));
  border-radius: var(--ui-menu-radius, var(--radius, .25rem));
  box-shadow: 0 4px 16px #0002;
}
.ui-menu-list:popover-open { position: fixed; inset: auto; overflow: visible; }
.ui-menu-list > li { position: relative; margin: 0; padding: 0; list-style: none; }
.ui-menu-item {
  display: flex;
  align-items: center;
  gap: .5rem;
  width: 100%;
  min-height: 0;
  padding: .35rem .85rem;
  font: inherit;
  text-align: start;
  text-decoration: none;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 0;
  cursor: pointer;
}
.ui-menu-item:not([aria-disabled="true"]):is(:hover, :focus-visible) {
  color: var(--ui-menu-active-fg, var(--accent-foreground, inherit));
  background: var(--ui-menu-active-bg, var(--accent, ButtonFace));
}
.ui-menu-item:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
.ui-menu-item[aria-disabled="true"] { opacity: .55; cursor: default; }
.ui-menu-divider { margin: .25rem 0; border: 0; border-block-start: 1px solid var(--ui-menu-border, var(--border, GrayText)); }
.ui-menu-shortcut, .ui-menu-arrow { margin-inline-start: auto; }
.ui-menu-shortcut { font-size: .875em; white-space: nowrap; opacity: .8; }
.ui-menu-list .ui-menu-submenu { inset-block-start: 0; inset-inline-start: 100%; }
.ui-menu-list .ui-menu-submenu-flipped { inset-inline: auto 100%; }
@media (max-width: 575.98px) {
  .ui-menu-list:popover-open { max-block-size: calc(100dvh - 8px); overflow: auto; }
  .ui-menu-list .ui-menu-submenu { position: static; max-inline-size: 100%; margin-inline-start: .75rem; }
}
</style>
