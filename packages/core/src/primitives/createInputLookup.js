import { defineComponent, h, mergeProps, shallowRef, toHandlerKey } from 'vue'
import InputLookup from './InputLookup.vue'

const { config: internalConfig, ...props } = InputLookup.props
const events = InputLookup.emits

export function createInputLookup(config) {
  return defineComponent({
    name: 'InputLookup',
    inheritAttrs: false,
    props,
    emits: events,
    setup(props, { attrs, emit, expose }) {
      const field = shallowRef()
      const listeners = Object.fromEntries(
        events.map(event => [toHandlerKey(event), (...args) => emit(event, ...args)])
      )
      expose({ validate: () => field.value?.validate() ?? Promise.resolve(false) })
      return () => h(InputLookup, mergeProps(attrs, props, listeners, { config, ref: field }))
    }
  })
}
