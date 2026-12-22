import type { VueSkinAdapter } from '../core/index.d.ts'
import type { DefineComponent } from 'vue'

export interface UiLovProps {
  modelValue?: boolean; title?: string; items?: Record<string, any>[]; selected?: string | number;
  valueKey?: string; codeKey?: string; labelKey?: string; codeLabel?: string; nameLabel?: string;
  query?: string; filterPosition?: 'top' | 'bottom' | 'external'; filterLabel?: string;
  emptyText?: string; noResultsText?: string; cancelLabel?: string; closable?: boolean;
  disabled?: boolean; closeOnSelect?: boolean; width?: string | number; height?: string | number; codeWidth?: string;
  verticalBorders?: boolean; horizontalBorders?: boolean;
}
export const Lov: DefineComponent<UiLovProps>
declare module 'vue' { export interface GlobalComponents { UiLov: typeof Lov } }
declare const adapter: VueSkinAdapter
export const adapterName: 'webtui'
export default adapter
