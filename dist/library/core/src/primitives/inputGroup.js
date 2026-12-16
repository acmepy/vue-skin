import { defineComponent, h, mergeProps, shallowRef, toHandlerKey } from 'vue'

export { useInputNextKey } from './inputNext.js'

export const InputControl = (_, { slots }) => slots.default?.()

export function createInputGroup(Input, { groupClass, addonClass, invalidClass, disabledClass, supportsFloating = false }) {
  const { floating, controlLayout, ...inputProps } = Input.props
  const events = Input.emits
  const GroupLayout = defineComponent({
    props: { invalid: Boolean, disabled: Boolean },
    setup: (props, { slots }) => () => h('div', {
      class: ['input-group ui-input-group', groupClass, props.invalid && invalidClass, props.disabled && disabledClass]
    }, slots.default?.())
  })

  return defineComponent({
    name: 'InputGroup',
    inheritAttrs: false,
    props: { ...inputProps, prefix: String, suffix: String, ...(supportsFloating ? { floating } : {}) },
    emits: events,
    setup(props, { attrs, slots, emit, expose }) {
      const input = shallowRef()
      const listeners = Object.fromEntries(events.map(event => [toHandlerKey(event), (...args) => emit(event, ...args)]))
      const addon = (text, children) => [text ? h('span', { class: addonClass }, text) : null, children?.()]
      expose({ validate: () => input.value?.validate() ?? Promise.resolve(false) })

      return () => {
        const { prefix, suffix, ...fieldProps } = props
        return h(Input, mergeProps(attrs, fieldProps, listeners, { ref: input, controlLayout: GroupLayout, floating: props.floating ?? false }), {
          prefix: () => addon(prefix, slots.prefix),
          suffix: () => addon(suffix, slots.suffix)
        })
      }
    }
  })
}
