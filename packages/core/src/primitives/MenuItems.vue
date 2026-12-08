<script setup>
import { nextTick, ref, useId } from 'vue'
import { UiIcon } from './icon.js'

const props = defineProps({ items: Array, id: String, labelledby: String, nested: Boolean, topLayer: Boolean })
const emit = defineEmits(['select', 'dismiss'])
const list = ref()
const active = ref()
const id = useId()
const controls = (menu = list.value) => [...menu.children]
  .map(row => row.firstElementChild)
  .filter(control => control?.matches('[role="menuitem"]:not([aria-disabled="true"])'))
const focusFirst = () => (controls()[0] ?? list.value)?.focus()
const focusLast = () => (controls().at(-1) ?? list.value)?.focus()
defineExpose({ focusFirst, focusLast, list })

async function open(item, focus = false) {
  if (item.disabled) return
  active.value = item.children?.length ? item.id : undefined
  if (active.value === undefined) return
  await nextTick()
  const submenu = list.value && controls().find(control => control.getAttribute('aria-expanded') === 'true')?.nextElementSibling
  if (!submenu || active.value !== item.id) return
  submenu.classList.remove('ui-menu-submenu-flipped')
  const bounds = submenu.getBoundingClientRect()
  if (bounds.right > window.innerWidth || bounds.left < 0) submenu.classList.add('ui-menu-submenu-flipped')
  if (focus) (controls(submenu)[0] ?? submenu).focus()
}
function dismiss() {
  const trigger = controls().find(control => control.getAttribute('aria-expanded') === 'true')
  active.value = undefined
  trigger?.focus()
}
function keydown(event) {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'ArrowRight', 'ArrowLeft', 'Escape']
  if (!keys.includes(event.key)) return
  const nodes = controls()
  const index = nodes.indexOf(event.target)
  event.preventDefault()
  event.stopPropagation()
  switch (event.key) {
    case 'Escape':
    case 'ArrowLeft': emit('dismiss'); break
    case 'ArrowRight': {
      const item = props.items.find(item => String(item.id) === event.target.dataset.menuId)
      if (item?.children?.length) open(item, true)
      break
    }
    case 'Home': focusFirst(); break
    case 'End': focusLast(); break
    case 'ArrowDown': (nodes[index + 1] ?? nodes[0])?.focus(); break
    case 'ArrowUp': (nodes[index - 1] ?? nodes.at(-1))?.focus(); break
  }
}
</script>

<template>
  <ul :id="props.id" ref="list" class="ui-menu-list" :class="{ 'ui-menu-submenu': nested }"
    :popover="topLayer ? 'manual' : undefined" role="menu" :aria-labelledby="labelledby" tabindex="-1" @keydown="keydown">
    <li v-for="(item, index) in items" :key="item.id" role="none">
      <hr v-if="item.divider" class="ui-menu-divider" role="separator">
      <template v-else>
        <component :is="item.href && !item.children?.length ? 'a' : 'button'" :id="id + '-' + index"
          class="ui-menu-item" role="menuitem" tabindex="-1"
          :data-menu-id="item.id" :type="item.href && !item.children?.length ? undefined : 'button'"
          :href="item.disabled || item.children?.length ? undefined : item.href"
          :aria-disabled="item.disabled || undefined" :aria-haspopup="item.children?.length ? 'menu' : undefined"
          :aria-expanded="item.children?.length ? active === item.id : undefined"
          :aria-keyshortcuts="item.shortcut?.replace(/\bCtrl\b/gi, 'Control')" @pointerenter="open(item)"
          @click="item.disabled ? $event.preventDefault() : item.children?.length ? open(item, true) : emit('select', item)">
          <UiIcon v-if="item.icon" :name="item.icon" size="sm" />
          <span>{{ item.label }}</span>
          <span v-if="item.shortcut" class="ui-menu-shortcut" aria-hidden="true">{{ item.shortcut }}</span>
          <span v-if="item.children?.length" class="ui-menu-arrow" aria-hidden="true">›</span>
        </component>
        <MenuItems v-if="item.children?.length && active === item.id" :items="item.children"
          :labelledby="id + '-' + index" nested @select="emit('select', $event)" @dismiss="dismiss" />
      </template>
    </li>
  </ul>
</template>
