import type { App, Component, ComputedRef, DefineComponent, MaybeRef, Plugin, Ref } from 'vue'

/** Keeps editor completion for known values while allowing adapter-specific strings. */
export type SuggestedValue<T extends string> = T | (string & {})
export type Variant = SuggestedValue<'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'ghost'>
export type ControlSize = SuggestedValue<'sm' | 'lg'>
export type IconSize = SuggestedValue<'xs' | 'sm' | 'md' | 'lg' | 'xl'> | number
export type InputType = SuggestedValue<'text' | 'password' | 'email' | 'search' | 'tel' | 'url' | 'number' | 'date' | 'time' | 'datetime-local'>
export type ButtonType = SuggestedValue<'button' | 'submit' | 'reset'>
export type ModalSize = SuggestedValue<'sm' | 'lg' | 'xl' | 'fullscreen'>
export type ToastPosition = 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end'
export type DialogType = 'alert' | 'info' | 'success' | 'warning' | 'error' | 'confirm' | 'prompt' | 'preloader'
export type Theme = 'light' | 'dark'
export type ThemeMode = Theme | 'system'
export type ThemeColor = SuggestedValue<'blue' | 'indigo' | 'purple' | 'pink' | 'red' | 'orange' | 'teal' | 'green'>
export interface ThemePreferences { mode: ThemeMode; color: ThemeColor; vibrant: boolean; monochrome: boolean }
export interface ThemeOptions extends Partial<ThemePreferences> { persist?: boolean; storageKey?: string; target?: HTMLElement }
export interface ThemeColorOption { value: string; label: string; color: string }
export interface ThemeService {
  state: Readonly<ThemePreferences>
  resolvedMode: ComputedRef<Theme>
  colors: ReadonlyArray<Readonly<ThemeColorOption>>
  persist: boolean
  storageKey: string
  setTheme(preferences: Partial<ThemePreferences>, remember?: boolean): void
  setMode(mode: ThemeMode, remember?: boolean): void
  setColor(color: ThemeColor): void
  setVibrant(vibrant: boolean): void
  setMonochrome(monochrome: boolean): void
  reset(): void
}
export interface ThemeAdapter { colors: ThemeColorOption[]; create(options: { target?: HTMLElement }): { apply(state: ThemePreferences & { resolvedMode: Theme }): void; dispose(): void } }
export type ComponentOf<Props> = DefineComponent<Props, {}, {}, {}, {}, {}, {}, string[]>

export interface UiButtonProps { variant?: Variant; size?: ControlSize; disabled?: boolean; loading?: boolean; type?: ButtonType; shortcut?: string | false }
export function useButtonShortcut(props: Pick<UiButtonProps, 'shortcut' | 'disabled' | 'loading'>): Ref<HTMLButtonElement | { $el: HTMLButtonElement } | undefined>
export function normalizeNextKey(value: unknown): string | false
export function useInputNextKey(options: {
  element: KeyboardSource<HTMLElement | null | undefined>
  key: KeyboardSource<string | boolean | undefined>
  validate?: () => boolean | Promise<boolean>
  disabled?: KeyboardSource<boolean>
}): void
export interface UiButtonGroupProps { size?: ControlSize; vertical?: boolean; label?: string }
export interface UiToolbarItem { id: string | number; label: string; icon?: string; href?: string; to?: string | Record<string, unknown>; target?: string; disabled?: boolean }
export interface UiToolbarProps { modelValue?: string | number | null; items?: UiToolbarItem[]; position?: 'top' | 'bottom'; fixed?: boolean; icons?: boolean; labels?: boolean; label?: string }
export function useToolbar(props: UiToolbarProps, emit: (...args: any[]) => void): { active(item: UiToolbarItem): boolean; component(item: UiToolbarItem): string; attributes(item: UiToolbarItem): Record<string, unknown>; select(item: UiToolbarItem, event: MouseEvent): void }
export type GridGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | '11' | '12' | 'auto'
export interface UiContainerProps { fluid?: boolean }
export interface UiRowProps { gap?: GridGap }
export interface UiColProps { span?: GridSpan; sm?: GridSpan; md?: GridSpan; lg?: GridSpan; xl?: GridSpan; xxl?: GridSpan }
export interface UiIconProps { name: string; label?: string; size?: IconSize }
export type ValidatorResult = boolean | string | null | undefined | void
export type Validator = (value: unknown) => ValidatorResult | Promise<ValidatorResult>
export interface UiInputValue { label: string; value: string | number; disabled?: boolean; [field: string]: unknown }
export type UiInputValuesOptions = {
  title?: string
  width?: string | number
  height?: string | number
  showButton?: boolean
  shortcut?: 'Alt+ArrowDown' | 'F4' | false
} & ({ data: readonly UiInputValue[]; endpoint?: never } | { endpoint: string; data?: never })
export interface UiInputProps { modelValue?: string | number; label?: string; type?: InputType; name?: string; placeholder?: string; help?: string; tooltip?: string; error?: string | boolean | null; validator?: Validator; disabled?: boolean; readonly?: boolean; required?: boolean; autocomplete?: string; floating?: boolean; labelPosition?: 'top' | 'inline'; keyNextItem?: string | boolean }
export interface UiInputLookupProps extends UiInputProps { values?: UiInputValuesOptions | readonly UiInputValue[] | string; codeWidth?: string | number; keyLov?: string | false; onSelect?: (option: UiInputValue) => void }
export interface UiInputGroupProps extends UiInputProps { prefix?: string; suffix?: string }
export type UiTreeViewNode = { id: string | number; divider: true } | { id: string | number; label: string; divider?: false; children?: UiTreeViewNode[]; href?: string; icon?: string; expanded?: boolean; disabled?: boolean }
export interface UiTreeViewProps { items?: UiTreeViewNode[]; modelValue?: string | number; orientation?: 'vertical' | 'horizontal'; singleExpand?: boolean; label?: string; onSelect?: (node: UiTreeViewNode) => void }
export type UiMenuItem = { id: string | number; divider: true } | { id: string | number; label: string; divider?: false; children?: UiMenuItem[]; href?: string; icon?: string; disabled?: boolean; shortcut?: string }
export interface UiMenuProps { items?: UiMenuItem[]; label?: string; shortcut?: string | false; disabled?: boolean; onSelect?: (item: UiMenuItem) => void }
export interface UiInputOtpProps { modelValue?: string; id?: string; name?: string; label?: string; help?: string; tooltip?: string; error?: string | boolean; validator?: Validator; length?: number; groupSize?: number; separator?: string; mode?: 'numeric' | 'alphanumeric'; password?: boolean; disabled?: boolean; readonly?: boolean; required?: boolean; autocomplete?: string }
export const inputOtpProps: Record<string, unknown>
export function useInputOtp(props: UiInputOtpProps, emit: (...args: any[]) => void): Record<string, any>
export interface UiAutocompleteOption { label: string; value?: unknown; [field: string]: unknown }
export interface UiAutocompleteProps extends Omit<UiInputProps, 'modelValue' | 'type' | 'floating' | 'labelPosition' | 'keyNextItem'> { modelValue?: string; data?: Array<string | UiAutocompleteOption>; minLength?: number; requireMatch?: boolean; id?: string }
export interface UiSelectOption { value: string | number; label: string }
export interface UiSelectProps { modelValue?: string | number; label?: string; options?: UiSelectOption[]; placeholder?: string; help?: string; tooltip?: string; error?: string | boolean | null; disabled?: boolean; required?: boolean; floating?: boolean }
export interface UiCheckboxProps { modelValue?: unknown; label?: string; help?: string; tooltip?: string; error?: string | boolean | null; disabled?: boolean; required?: boolean; trueValue?: unknown; falseValue?: unknown }
export interface UiRadioProps { modelValue?: string | number | boolean; value: string | number | boolean; name?: string; label?: string; help?: string; tooltip?: string; error?: string | boolean | null; disabled?: boolean; required?: boolean }
export interface UiSwitchProps extends UiCheckboxProps {}
export interface UiTextareaProps { modelValue?: string | number; label?: string; name?: string; placeholder?: string; help?: string; tooltip?: string; error?: string | boolean | null; disabled?: boolean; readonly?: boolean; required?: boolean; rows?: number; maxlength?: number }
export interface UiListProps { title?: string; divided?: boolean; bordered?: boolean; filter?: boolean; minLength?: number }
export interface UiListItemProps { href?: string; target?: string; header?: string; title?: string; subtitle?: string; text?: string; footer?: string; after?: string; badge?: string | number; badgeVariant?: Variant; active?: boolean; disabled?: boolean; groupTitle?: boolean; tooltip?: string; filterText?: string }
export interface UiLinkProps { href?: string; target?: string; disabled?: boolean }
export interface UiNavbarProps { title?: string; fixed?: boolean; sticky?: boolean }
export interface UiThemeSwitcherProps { modelValue?: Theme | null; storageKey?: string; persist?: boolean }
export interface UiThemeSelectorProps { modelValue?: Partial<ThemePreferences>; inline?: boolean; label?: string }
export interface UiSidebarProps { modelValue?: boolean; position?: SuggestedValue<'start' | 'end'>; width?: string; breakpoint?: SuggestedValue<'sm' | 'md' | 'lg' | 'xl' | 'xxl'> }
export interface UiCardProps { title?: string }
export type ChartType = 'bar' | 'line' | 'doughnut' | 'pie' | 'radar' | 'polarArea' | 'scatter' | 'bubble'
export interface UiChartDataset { label?: string; data: unknown[]; [option: string]: unknown }
export interface UiChartData { labels?: unknown[]; datasets: UiChartDataset[] }
export interface UiChartProps { type?: ChartType; data?: UiChartData; options?: Record<string, unknown>; title?: string; label?: string; height?: number | string }
export interface UiDataTableColumn { label?: string; align?: 'start' | 'center' | 'end' }
/** Slots: actions/footer ({ data: filtered rows, total: original count }), detail ({ row, index }). */
export interface UiDataTableProps { data?: Record<string, unknown>[]; header?: Record<string, UiDataTableColumn>; footer?: string; title?: string; detailLabel?: string; filter?: boolean; showId?: boolean; verticalBorders?: boolean; horizontalBorders?: boolean; scroll?: boolean | string; striped?: boolean }
export interface UiDataTableColumnButtonItem { label: string; icon?: string; link?: string; value?: unknown; variant?: Variant; disabled?: boolean }
export interface UiDataTableColumnButtonProps { items?: UiDataTableColumnButtonItem[]; size?: ControlSize; variant?: Variant }
export interface UiAccordionItem { id: string | number; title: string; content: string }
export interface UiAccordionProps { modelValue?: string | number | null; items?: UiAccordionItem[]; flush?: boolean }
export interface UiTabItem { id: string | number; label: string; content: string; disabled?: boolean }
export interface UiTabsProps { modelValue?: string | number | null; items?: UiTabItem[]; justified?: boolean }
export interface UiModalProps { modelValue?: boolean; title?: string; size?: ModalSize; centered?: boolean; closable?: boolean }
export interface UiDialogProps { modelValue?: boolean; type?: DialogType; title?: string; message?: string; label?: string; inputValue?: string; placeholder?: string; acceptText?: string; cancelText?: string; buttons?: Array<{ label: string; value: unknown; variant?: Variant }> }
export interface UiDropdownItem { label: string; value?: unknown; href?: string; disabled?: boolean }
export interface UiDropdownProps { label?: string; items?: UiDropdownItem[]; variant?: Variant; size?: ControlSize; align?: SuggestedValue<'start' | 'end'>; disabled?: boolean }
export interface UiAlertProps { variant?: Variant; dismissible?: boolean }
export interface UiBadgeProps { variant?: Variant; pill?: boolean }
export interface UiToastProps { modelValue?: boolean; title?: string; message?: string; variant?: Variant; position?: ToastPosition; autohide?: boolean; delay?: number; closable?: boolean }
export interface UiSpinnerProps { size?: ControlSize; label?: string }
export type StepId = string | number
export type StepOrientation = 'horizontal' | 'vertical'
export interface UiStepItem { id: StepId; label: string; description?: string; disabled?: boolean; completed?: boolean }
export interface UiStepperProps { modelValue?: StepId | null; items?: UiStepItem[]; orientation?: StepOrientation; linear?: boolean; readonly?: boolean; disabled?: boolean; label?: string }
export function useStepState(props: { readonly items: UiStepItem[]; readonly modelValue?: StepId | null }): { activeIndex: ComputedRef<number>; current: ComputedRef<UiStepItem | undefined>; completed(index: number): boolean }

export const UiIcon: ComponentOf<UiIconProps>
export const requiredComponents: readonly string[]
export const componentContracts: Readonly<Record<string, { props: readonly string[]; events?: readonly string[]; slots?: readonly string[] }>>

export interface VueSkinAdapter { name: string; components: Record<string, Component>; theme?: ThemeAdapter; install?: (app: App, options?: unknown) => void }
export interface DialogOptions { label?: string; initialValue?: string; placeholder?: string; acceptText?: string; cancelText?: string; buttons?: Array<{ label: string; value: unknown; variant?: Variant }> }
export interface DialogService { alert(message: string, title?: string, options?: DialogOptions): Promise<void>; info(message: string, title?: string, options?: DialogOptions): Promise<void>; success(message: string, title?: string, options?: DialogOptions): Promise<void>; warning(message: string, title?: string, options?: DialogOptions): Promise<void>; error(message: string, title?: string, options?: DialogOptions): Promise<void>; confirm(message: string, title?: string, options?: DialogOptions): Promise<boolean>; choice(message: string, title?: string, options?: DialogOptions): Promise<unknown>; prompt(message: string, title?: string, options?: DialogOptions): Promise<string | null>; preloader(title?: string, options?: DialogOptions & { message?: string }): { close(): void }; Host: Component }
export type VueSkin = Plugin & { dialog: DialogService; theme: ThemeService }

export function validateAdapter(adapter: VueSkinAdapter): VueSkinAdapter
export function createVueSkin(options: { adapter: VueSkinAdapter; theme?: ThemeOptions }): VueSkin
export type KeyboardContext = 'application' | 'screen' | 'modal' | 'selector'
export type KeyboardSource<T> = T | Readonly<{ value: T }> | (() => T)
export function provideKeyboardContext(type: KeyboardContext, element: KeyboardSource<HTMLElement | null | undefined>): void
export function useKeyboardShortcut(binding: {
  key: KeyboardSource<string | false | undefined>
  element?: KeyboardSource<HTMLElement | null | undefined>
  enabled?: KeyboardSource<boolean>
  focusOnly?: boolean
  allowEditable?: boolean
  run: (event: KeyboardEvent) => void | Promise<unknown>
}): void
export function useTheme(): ThemeService
export function createDialogService(adapter: VueSkinAdapter): DialogService
export function useFieldIds(id?: MaybeRef<string | undefined>, help?: MaybeRef<unknown>, error?: MaybeRef<unknown>): { inputId: ComputedRef<string>; helpId: ComputedRef<string | undefined>; errorId: ComputedRef<string | undefined>; describedBy: ComputedRef<string | undefined> }

declare module 'vue' {
  export interface GlobalComponents {
    UiButton: ComponentOf<UiButtonProps>
    UiButtonGroup: ComponentOf<UiButtonGroupProps>
    UiContainer: ComponentOf<UiContainerProps>
    UiRow: ComponentOf<UiRowProps>
    UiCol: ComponentOf<UiColProps>
    UiIcon: ComponentOf<UiIconProps>
    UiInput: ComponentOf<UiInputProps>
    UiInputLookup: ComponentOf<UiInputLookupProps>
    UiTreeView: ComponentOf<UiTreeViewProps>
    UiMenu: ComponentOf<UiMenuProps>
    UiInputGroup: ComponentOf<UiInputGroupProps>
    UiInputOtp: ComponentOf<UiInputOtpProps>
    UiAutocomplete: ComponentOf<UiAutocompleteProps>
    UiSelect: ComponentOf<UiSelectProps>
    UiCheckbox: ComponentOf<UiCheckboxProps>
    UiRadio: ComponentOf<UiRadioProps>
    UiSwitch: ComponentOf<UiSwitchProps>
    UiTextarea: ComponentOf<UiTextareaProps>
    UiList: ComponentOf<UiListProps>
    UiListItem: ComponentOf<UiListItemProps>
    UiLink: ComponentOf<UiLinkProps>
    UiNavbar: ComponentOf<UiNavbarProps>
    UiThemeSwitcher: ComponentOf<UiThemeSwitcherProps>
    UiThemeSelector: ComponentOf<UiThemeSelectorProps>
    UiSidebar: ComponentOf<UiSidebarProps>
    UiCard: ComponentOf<UiCardProps>
    UiChart: ComponentOf<UiChartProps>
    UiDataTable: ComponentOf<UiDataTableProps>
    UiDataTableColumnButton: ComponentOf<UiDataTableColumnButtonProps>
    UiAccordion: ComponentOf<UiAccordionProps>
    UiTabs: ComponentOf<UiTabsProps>
    UiStepper: ComponentOf<UiStepperProps>
    UiToolbar: ComponentOf<UiToolbarProps>
    UiModal: ComponentOf<UiModalProps>
    UiDialog: ComponentOf<UiDialogProps>
    UiDialogHost: ComponentOf<Record<string, never>>
    UiDropdown: ComponentOf<UiDropdownProps>
    UiAlert: ComponentOf<UiAlertProps>
    UiBadge: ComponentOf<UiBadgeProps>
    UiToast: ComponentOf<UiToastProps>
    UiSpinner: ComponentOf<UiSpinnerProps>
  }
}

export {}
