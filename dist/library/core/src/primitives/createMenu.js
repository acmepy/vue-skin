import { defineComponent, h } from 'vue'
import Menu from './Menu.vue'

export function createMenu({ Button, triggerClass, menuClass } = {}) {
  return defineComponent({
    name: 'UiMenu',
    props: {
      label: String,
      items: Array,
      shortcut: [String, Boolean],
      disabled: Boolean
    },
    emits: ['select'],
    setup(props, { emit }) {
      return () => h(Menu, {
        ...props,
        class: menuClass,
        trigger: Button,
        triggerClass,
        onSelect: item => emit('select', item)
      })
    }
  })
}
