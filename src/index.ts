/**
 * @antadesign/anta — Anta design system
 *
 * Portable UI components with web component internals and JSX wrappers.
 * Works with React, Preact (via compat or `configure()`), or any custom JSX runtime.
 *
 * The package root exports JSX wrappers without element registration or CSS.
 * Use it in a server or worker renderer, or pair it with explicit browser imports.
 *
 * For the default browser setup, import `@antadesign/anta/bundle` and
 * `@antadesign/anta/bundle.css`. For separate browser imports, use
 * `@antadesign/anta/elements` or the individual `@antadesign/anta/elements/a-*`
 * entries. Load `@antadesign/anta/tokens.css` with these separate entries.
 *
 * Choose components by the interaction:
 * - Set `onValueRequest` on a controlled Switch, Checkbox, RadioGroup, or Calendar
 *   to receive the next value directly. `onValueChange` observes applied changes.
 * - Link renders a native anchor for inline navigation. Pass `href`.
 * - Tabs and TabPanel switch views. Pass `options` with unique `value` fields.
 *   Pass `value` and `onActivate` for controlled selection. Pass `tabsId`
 *   to a panel in a separate layout region. Use `closeLabel` and `onClose`
 *   for closable views. Use TabList and Tab for custom labels and adjacent controls.
 * - Menu contains choices and custom content. Use a named `data-menu-close`
 *   action and `onCloseAction` to commit changes before dismissal.
 * - Render a conditional `<Toast onDismiss={hide}>…</Toast>` inside `Toaster`.
 *   Remove the toast in `onDismiss`. To use the store, call
 *   `Toaster.manager.add(() => 'Saved')`. Use Banner for an inline status or alert.
 * - Pass `header` and `subtitle` to Card. Use CardLayout with CardHeader for
 *   heading actions. Set `wrapActions` on CardHeader for narrow cards.
 *   Set `scroll` and `style.maxBlockSize` on CardBody.
 * - Panel can maximize in place while its children stay mounted. Use
 *   `variant="surface"` for a padded settings region.
 * - Tag displays a status badge or filter chip. Pass `onRemove` for a remove button.
 * - Avatar displays a profile photo. Pass `initials` and `name` for an initials
 *   fallback and `initialsTone` to tint it.
 * - Text styles body text and metadata. Use `dateTime` for a native timestamp.
 * - Expander reveals a collapsible section. Use its `actions` for separate controls.
 *
 * @packageDocumentation
 */
export { Avatar } from './components/Avatar' /** Profile image or initials. Pass `initialsTone` to tint the initials and their background. */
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
export { Text } from './components/Text' /** Typography for body text and metadata. Pass `dateTime` for a native timestamp. */
export type { TextProps, ExpandMode } from './components/Text'
export { Box } from './components/Box'
export type { BoxProps } from './components/Box'
export { Capture } from './components/Capture'
export type { CaptureProps } from './components/Capture'
export { Panel } from './components/Panel' /** Scroll container that can maximize. Use `variant="surface"` for a content-sized settings region. */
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
export { Tag } from './components/Tag' /** Status badge, count, or filter chip. Pass `onRemove` for a named keyboard-focusable remove button. */
export type { TagProps } from './components/Tag'
export { Icon } from './components/Icon'
export type { IconProps } from './components/Icon'
export { Link } from './components/Link' /** Inline navigation with a native anchor. Pass `href`. */
export type { LinkProps } from './components/Link'
export { Button } from './components/Button' /** Action button or link with `href`. Use `tone="critical"` for destructive actions. */
export type {
  ButtonProps,
  BaseButtonProps,
  ContentMode,
  SubmitMode,
  PriorityMode,
  UnderlineMode,
} from './components/Button'
export { ButtonCopy } from './components/ButtonCopy' /** Clipboard button. `copy` takes plain text. `copyNode` copies an ancestor region with its formatting. */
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
export { Tooltip } from './components/Tooltip' /** Keep it mounted inside its trigger. It opens on hover or focus and closes on Escape. */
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
export { Expander } from './components/Expander' /** Collapse and expand content with this disclosure. Pair `open` with `onStateChange` for controlled state. */
export type { ExpanderProps } from './components/Expander'
export { Input } from './components/Input' /** Text field with a `label`. Pass `multiline` for a textarea or `rows` for a fixed row count. */
export type { InputProps, InputChangeAttrs, InputFormValue } from './components/Input'
export { Slider } from './components/Slider' /** Slider for a numeric value or range. Use `onValueChange` for updates and `onValueCommit` for committed edits. */
export type { SliderProps, SliderMarker, SliderChangeAttrs, SliderRangeValue, SliderValue } from './components/Slider'
export { Calendar } from './components/Calendar'
export type { CalendarProps, CalendarChangeAttrs } from './components/Calendar'
export { InputDate } from './components/InputDate'
export type { InputDateProps, InputDateChangeAttrs } from './components/InputDate'
export { InputTime } from './components/InputTime' /** Segmented time input. Read `value` (`HH:mm` or `''`) in the second argument to `onValueChange`. */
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
export { Tabs } from './components/Tabs' /** Tab strip with `options`. Use `onActivate` for controlled selection or reselect. */
export type { TabsProps, TabOption, TabsChangeAttrs } from './components/Tabs'
export { TabList } from './components/TabList' /** Tab strip with `renderTab` and `renderAction` callbacks for app-owned markup. */
export type { TabListItem, TabListProps, TabListTabProps } from './components/TabList'
export { Tab } from './components/Tab' /** One tab. Pass the props from `TabList`'s `renderTab` callback. */
export type { TabProps } from './components/Tab'
export type { TabActivateDetail } from './general_types'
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
export { TabPanel } from './components/TabPanel' /** Content for the tab with the same `value`. */
export type { TabPanelProps } from './components/TabPanel'
export { Dialog } from './components/Dialog'
export type { DialogProps } from './components/Dialog'
export { Card } from './components/Card' /** Content surface with `header`, `subtitle`, and `footer`. */
export { CardLayout, CardHeader, CardBody, CardFooter } from './components/Card' /** Explicit card regions for custom headings, actions, and a scrolling body. */
export type { CardProps, CardLayoutProps, CardHeaderProps, CardBodyProps } from './components/Card'
export { Banner } from './components/Banner' /** Inline Alert or status notice. Use `role="alert"` for urgent announcements and `dismissed` to control visibility. */
export type { BannerProps } from './components/Banner'
export { Toast } from './components/Toast' /** App-owned notification JSX. Render a conditional Toast inside Toaster and remove it in onDismiss. */
export type { ToastProps } from './components/Toast'
export { Toaster, createToaster } from './components/Toaster' /** Notification region for JSX Toast children and messages from Toaster.manager. */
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
