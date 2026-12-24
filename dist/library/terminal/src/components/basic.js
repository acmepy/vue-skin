import { defineComponent, h, mergeProps } from 'vue'
import { UiIcon, useButtonShortcut, useLinkShortcut } from '../../../core/src/index.js'
export const variant = v => v?.startsWith('outline') ? 'outline' : (v || 'primary')
export const Button = defineComponent({
  inheritAttrs: false, props: { variant: { default: 'primary' }, size: String, disabled: Boolean, loading: Boolean, type: { default: 'button' }, shortcut: [String, Boolean] },
  setup: (p, { attrs, slots }) => {
    const button = useButtonShortcut(p)
    return () => h('button', mergeProps(attrs, { ref: button }, { class: ['button', 'is-' + variant(p.variant)], type: p.type, disabled: p.disabled || p.loading, 'data-variant': variant(p.variant), 'data-tone': p.variant, 'data-size': p.size }), [p.loading ? h(Spinner, { size: 'sm', label: '', 'aria-hidden': 'true' }) : null, slots.icon?.(), slots.default?.()])
  }
})
export const ButtonGroup = defineComponent({ props: { size: String, vertical: Boolean, label: { default: 'Grupo de botones' } }, setup: (p, { slots }) => () => h('div', { class: 'button-group tc-button-group', role: 'group', 'aria-label': p.label, 'data-orientation': p.vertical ? 'vertical' : 'horizontal', 'data-size': p.size }, slots.default?.()) })
export const Block = defineComponent({ props: { title: String }, setup: (p, { slots }) => () => h('fieldset', { class: 'block tc-block', 'is-': 'block' }, [p.title || slots.legend ? h('legend', { class: 'block-legend tc-block-legend' }, slots.legend?.() ?? p.title) : null, slots.default ? h('div', { class: 'block-content tc-block-content' }, slots.default()) : null]) })
export const Badge = defineComponent({ props: { variant: { default: 'primary' }, pill: Boolean }, setup: (p, { slots }) => () => h('span', { class: ['tag', 'is-' + variant(p.variant), { 'tc-pill': p.pill }], 'data-variant': variant(p.variant), 'data-tone': p.variant }, slots.default?.()) })
export const Spinner = defineComponent({
  props: { size: String, label: { default: 'Cargando…' } },
  setup: p => () => h('span', { role: 'status', class: 'tc-spinner-status' }, [
    h('span', { class: 'tc-spinner', 'data-size': p.size, 'aria-hidden': 'true' }),
    h('span', { class: 'tc-sr-only' }, p.label)
  ])
})
export const Card = defineComponent({ props: { title: String }, setup: (p, { slots }) => () => h('section', { class: 'card tc-card' }, [p.title || slots.header ? h('header', { class: 'card-header' }, slots.header?.() ?? h('h2', { class: 'card-header-title' }, p.title)) : null, slots.default ? h('section', { class: 'card-content' }, slots.default()) : null, slots.list?.(), slots.footer ? h('footer', { class: 'card-footer' }, slots.footer()) : null]) })
export const Link = defineComponent({
  inheritAttrs: false, props: { href: String, target: String, disabled: Boolean, shortcut: [String, Boolean] }, emits: ['click'],
  setup: (p, { attrs, slots, emit }) => {
    const link = useLinkShortcut(p)
    return () => h('a', mergeProps(attrs, { ref: link, class: 'tc-link', href: p.disabled ? undefined : p.href, target: p.target, 'aria-disabled': p.disabled || undefined, tabindex: p.disabled ? -1 : undefined, onClick: e => { if (p.disabled) e.preventDefault(); else emit('click', e) } }), slots.default?.())
  }
})
export const Navbar = defineComponent({ props: { title: String, fixed: Boolean, sticky: Boolean }, setup: (p, { slots }) => () => h('nav', { class: ['tc-navbar', { 'tc-navbar-fixed': p.fixed, 'tc-navbar-sticky': p.sticky }] }, [h('div', { class: 'tc-navbar-start' }, [slots.start?.(), slots.brand?.() ?? h('span', { class: 'tc-navbar-brand' }, p.title)]), h('div', { class: 'tc-navbar-content' }, slots.default?.()), h('div', { class: 'tc-navbar-end' }, slots.end?.())]) })
export const Container = defineComponent({ props: { fluid: Boolean }, setup: (p, { slots }) => () => h('div', { class: ['tc-container', { 'tc-container-fluid': p.fluid }] }, slots.default?.()) })
export const Row = defineComponent({ props: { gap: { default: 'md' } }, setup: (p, { slots }) => () => h('div', { class: 'tc-row', style: { '--tc-gap': ({ none: '0px', xs: '.25rem', sm: '.5rem', md: '1rem', lg: '1.5rem', xl: '3rem' })[p.gap] ?? '1rem' } }, slots.default?.()) })
const span = v => v === 'auto' || /^(?:[1-9]|1[0-2])$/.test(v)
export const Col = defineComponent({ props: { span: [Number, String], sm: [Number, String], md: [Number, String], lg: [Number, String], xl: [Number, String], xxl: [Number, String] }, setup: (p, { slots }) => () => h('div', { class: ['tc-col', ...['span', 'sm', 'md', 'lg', 'xl', 'xxl'].filter(k => span(p[k])).map(k => `tc-col-${k}-${p[k]}`)] }, slots.default?.()) })
export { UiIcon as Icon }
