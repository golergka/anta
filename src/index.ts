/**
 * @antadesign/anta — Anta design system
 *
 * Portable UI components with web component internals and JSX wrappers.
 * Works with React, Preact (via compat or `configure()`), or any custom JSX runtime.
 *
 * Import components from this entry point:
 * ```ts
 * import { Progress } from '@antadesign/anta'
 * ```
 *
 * Browser bundlers register the elements these components use when they render.
 * For raw custom elements, import the browser entries directly:
 * ```ts
 * import '@antadesign/anta/elements'
 * ```
 *
 * @packageDocumentation
 */
export { Avatar } from './components/Avatar'
export type { AvatarProps } from './components/Avatar'
export {
  resolveAvatar,
  avatarToSvg,
  getInitials,
  hashSeed,
  mulberry32,
  rngFromSeed,
  maxChroma,
  oklchString,
  colorLightness,
  hasFigure,
  DEFAULT_CONFIG,
} from './avatar-core'
export type {
  AvatarGenConfig,
  DimMode,
  ScalarDim,
  Vec2Dim,
  ColorDim,
  ResolvedAvatar,
  ResolvedHead,
  ResolvedBody,
  SvgOptions,
} from './avatar-core'
export { Progress } from './components/Progress'
export type { ProgressProps } from './components/Progress'
export { Loader } from './components/Loader'
export type { LoaderProps } from './components/Loader'
export { Text } from './components/Text'
export type { TextProps, ExpandMode } from './components/Text'
export { Box } from './components/Box'
export type { BoxProps } from './components/Box'
export { Capture } from './components/Capture'
export type { CaptureProps } from './components/Capture'
/**
 * Panel is a scroll container that can maximize to the viewport and restore without remounting its content.
 * @see [Panel guide](../docs/components/panel.md)
 */
export { Panel } from './components/Panel'
export type { PanelProps } from './components/Panel'
export type { PanelState } from './general_types'
export type {
  CaptureInputCancelReason, CaptureInputDirection, CaptureInputDirections, CaptureInputGeometry,
  CaptureInputModifier, CapturePan, CapturePanInertia, CapturePanInput, CapturePointerActivationReason,
  CapturePointerCapture, CapturePointerInput, CapturePointerStart, CapturePointerType,
  CaptureWheelActivation, CaptureWheelActivationReason, CaptureWheelInput, CaptureWheelSettle,
  SerializedMouseEvent, SerializedPointerEvent, SerializedWheelEvent,
} from './capture-types'
export type {
  BoxChange,
  BoxContext,
  BoxContextChange,
  BoxDisplay,
  BoxFont,
  BoxInset,
  BoxMeasurement,
  BoxMeasurementChange,
  BoxObservation,
  BoxRect,
  BoxMode,
  BoxOS,
  BoxBrowser,
  BoxPointer,
} from './box-types'
export { Title } from './components/Title'
export type { TitleProps } from './components/Title'
/**
 * Tag displays status badges, counts, and filter chips.
 * For a removable chip, give the Button inside the Tag an accessible name and handle removal in your app.
 * @see [Tag guide](../docs/components/tag.md#interactive-tags)
 */
export { Tag } from './components/Tag'
export type { TagProps } from './components/Tag'
export { Icon } from './components/Icon'
export type { IconProps } from './components/Icon'
export { Button } from './components/Button'
export type {
  ButtonProps,
  BaseButtonProps,
  ContentMode,
  SubmitMode,
  PriorityMode,
  UnderlineMode,
} from './components/Button'
export { ButtonCopy } from './components/ButtonCopy'
export type { ButtonCopyProps } from './components/ButtonCopy'
export type { CopyTarget } from './components/copy-props'
export { Breadcrumbs } from './components/Breadcrumbs'
export type {
  BreadcrumbsProps,
  BreadcrumbItem,
  BreadcrumbLinkItem,
  BreadcrumbActionItem,
  BreadcrumbCopyItem,
  BreadcrumbSeparator,
  BreadcrumbTextSeparator,
} from './components/Breadcrumbs'
export { ICON_SHAPES, ICON_SYNONYMS } from './elements/a-icon.shapes'
export { Tooltip } from './components/Tooltip'
export type { TooltipProps } from './components/Tooltip'
export { Checkbox } from './components/Checkbox'
export type { CheckboxProps, CheckboxValue } from './components/Checkbox'
export { Switch } from './components/Switch'
export type { SwitchProps, SwitchChangeAttrs } from './components/Switch'
export { Menu } from './components/Menu'
export type { MenuProps } from './components/Menu'
export { MenuItem } from './components/MenuItem'
export type {
  MenuItemProps,
  MenuItemCommonProps,
  MenuItemLinkMode,
  MenuItemActionMode,
} from './components/MenuItem'
export { MenuItemCopy } from './components/MenuItemCopy'
export type { MenuItemCopyProps } from './components/MenuItemCopy'
export { MenuSeparator } from './components/MenuSeparator'
export type { MenuSeparatorProps } from './components/MenuSeparator'
export { MenuGroup } from './components/MenuGroup'
export type { MenuGroupProps } from './components/MenuGroup'
export { Expander } from './components/Expander'
export type { ExpanderProps } from './components/Expander'
export { Input } from './components/Input'
export type { InputProps, InputChangeAttrs, InputFormValue } from './components/Input'
export { Slider } from './components/Slider'
export type { SliderProps, SliderMarker, SliderChangeAttrs, SliderRangeValue, SliderValue } from './components/Slider'
export { Calendar } from './components/Calendar'
export type { CalendarProps, CalendarChangeAttrs } from './components/Calendar'
export { InputDate } from './components/InputDate'
export type { InputDateProps, InputDateChangeAttrs } from './components/InputDate'
export { InputTime } from './components/InputTime'
export type { InputTimeProps, InputTimeChangeAttrs } from './components/InputTime'
export { InputAutocomplete } from './components/InputAutocomplete'
export type { InputAutocompleteProps } from './components/InputAutocomplete'
export {
  buildMonth,
  getWeekdays,
  firstDayOfWeek,
  clampDate,
  isOutOfRange,
  parseISODate,
  parseDateInput,
  formatDateInput,
  dateFormatPattern,
  parseTimeInput,
  parseDateTimeInput,
  formatDateTimeInput,
  dateTimeFormatPattern,
  usesHour12,
} from './calendar-core'
export type {
  CalendarDay,
  CalendarWeekday,
  CalendarMonth,
  BuildMonthOptions,
  ParseDateOptions,
} from './calendar-core'
export { RadioGroup } from './components/RadioGroup'
export type { RadioGroupProps, RadioOption } from './components/RadioGroup'
export { Select, optionsWithSelection } from './components/Select'
export type {
  SelectProps,
  SelectCommonProps,
  OptionValue,
  SelectOption,
  SelectGroup,
  SelectSubmenu,
  SelectItem,
  SelectChangeAttrs,
  OptionState,
  TriggerState,
  EmptyState,
  SelectionState,
  SelectedOption,
  SelectedGroup,
  SelectedSubmenu,
  SelectedItem,
} from './components/Select'
export { SelectFaceted } from './components/SelectFaceted'
export type {
  SelectFacetedProps,
  SelectFacet,
  SelectFacetSingle,
  SelectFacetMultiple,
  SelectFacetText,
  SelectFacetCustom,
  SelectFacetCustomContext,
  FacetFilter,
  SelectFacetedValue,
  SelectFacetedChangeAttrs,
  SelectFacetedTriggerState,
} from './components/SelectFaceted'
/**
 * Tabs switches between related views. For tabbed content, pair each option with a TabPanel that has the same `value`.
 * @see [Tabs guide](../docs/components/tabs.md#panels)
 */
export { Tabs } from './components/Tabs'
export type { TabsProps, TabOption, TabsChangeAttrs } from './components/Tabs'
export { Steps } from './components/Steps'
export type {
  StepsProps,
  StepMarker,
  StepMarkerState,
  StepOption,
  StepPriority,
  StepState,
  StepTone,
} from './components/Steps'
/**
 * TabPanel displays content for the matching active tab in Tabs.
 * @see [Tabs guide](../docs/components/tabs.md#panels)
 */
export { TabPanel } from './components/TabPanel'
export type { TabPanelProps } from './components/TabPanel'
export { Dialog } from './components/Dialog'
export type { DialogProps } from './components/Dialog'
/**
 * Card groups related content. It can display a header, subtitle, body, and footer.
 * Pass a custom `header` node to put a control beside the title.
 * @see [Card guide](../docs/components/card.md#header-controls)
 */
export { Card } from './components/Card'
export type { CardProps } from './components/Card'
/**
 * Alert and status notices use Banner, which can display actions and a dismiss control.
 * Use `role="alert"` for urgent messages.
 * With `dismissed` set, `onDismiss` reports a request. Update `dismissed` to hide the Banner.
 * @see [Banner guide](../docs/components/banner.md#controlled-vs-uncontrolled)
 */
export { Banner } from './components/Banner'
export type { BannerProps } from './components/Banner'
/**
 * Toaster displays temporary toast notifications. Use `Toaster.manager.add` to show a toast.
 * The timer pauses while the pointer is over the toast or focus is inside it.
 * Use `createToaster` for a separate notification store.
 * @see [Toaster guide](../docs/components/toaster.md#timing-and-dismissal)
 */
export { Toaster, createToaster } from './components/Toaster'
export type {
  ToasterProps,
  ToasterManager,
  ToastOptions,
  ToastPlacement,
  ToastContent,
  ToastRender,
} from './components/Toaster'
export type { BaseProps, BaseAttributes, ToneScope } from './general_types'
export { configure } from './jsx-runtime'
export { isContainedEvent } from './event-containment'
export type { AntaIntrinsicElements, RendererHooks, RendererOptions } from './jsx-runtime'

/**
 * Seed interface for the icon shape registry. The generated
 * `a-icon.shapes.d.ts` augments this interface with one key per
 * available shape; consumers can do the same with their own generated
 * .d.ts files (TypeScript merges them by interface name). `loader` is the
 * animated string-shape alias; its CSS lives with the Loader component rather
 * than the generated static SVG set.
 */
export interface IconShapes {
  loader: true
}
export type IconShape = keyof IconShapes
