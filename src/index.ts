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
/** @see [Component documentation](../docs/components/avatar.md) */
export { Avatar } from './components/Avatar' /** Profile image or initials. Pass `initialsTone` to tint the initials and their background. */
/** @see [Component documentation](../docs/components/avatar.md) */
export type { AvatarProps } from './components/Avatar'
/** @see [Component documentation](../docs/components/avatar.md) */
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
/** @see [Component documentation](../docs/components/avatar.md) */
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
/** @see [Component documentation](../docs/components/progress.md) */
export { Progress } from './components/Progress'
/** @see [Component documentation](../docs/components/progress.md) */
export type { ProgressProps } from './components/Progress'
/** @see [Component documentation](../docs/components/loader.md) */
export { Loader } from './components/Loader'
/** @see [Component documentation](../docs/components/loader.md) */
export type { LoaderProps } from './components/Loader'
/** @see [Component documentation](../docs/components/text.md) */
export { Text } from './components/Text' /** Typography for body text and metadata. Pass `dateTime` for a native timestamp. */
/** @see [Component documentation](../docs/components/text.md) */
export type { TextProps, ExpandMode } from './components/Text'
/** @see [Component documentation](../docs/components/box.md) */
export { Box } from './components/Box'
/** @see [Component documentation](../docs/components/box.md) */
export type { BoxProps } from './components/Box'
/** @see [Component documentation](../docs/components/capture.md) */
export { Capture } from './components/Capture'
/** @see [Component documentation](../docs/components/capture.md) */
export type { CaptureProps } from './components/Capture'
/** @see [Component documentation](../docs/components/panel.md) */
export { Panel } from './components/Panel' /** Scroll container that can maximize. Use `variant="surface"` for a content-sized settings region. */
/** @see [Component documentation](../docs/components/panel.md) */
export type { PanelProps } from './components/Panel'
export type { PanelState } from './general_types'
/** @see [Component documentation](../docs/components/capture.md) */
export type {
  CaptureInputCancelReason, CaptureInputDirection, CaptureInputDirections, CaptureInputGeometry,
  CaptureInputModifier, CapturePan, CapturePanInertia, CapturePanInput, CapturePointerActivationReason,
  CapturePointerCapture, CapturePointerInput, CapturePointerStart, CapturePointerType,
  CaptureWheelActivation, CaptureWheelActivationReason, CaptureWheelInput, CaptureWheelSettle,
  SerializedMouseEvent, SerializedPointerEvent, SerializedWheelEvent,
} from './capture-types'
/** @see [Component documentation](../docs/components/box.md) */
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
/** @see [Component documentation](../docs/components/title.md) */
export { Title } from './components/Title'
/** @see [Component documentation](../docs/components/title.md) */
export type { TitleProps } from './components/Title'
/** @see [Component documentation](../docs/components/tag.md) */
export { Tag } from './components/Tag' /** Status badge, count, or filter chip. Pass `onRemove` for a named keyboard-focusable remove button. */
/** @see [Component documentation](../docs/components/tag.md) */
export type { TagProps } from './components/Tag'
/** @see [Component documentation](../docs/components/icon.md) */
export { Icon } from './components/Icon'
/** @see [Component documentation](../docs/components/icon.md) */
export type { IconProps } from './components/Icon'
/** @see [Component documentation](../docs/components/button.md) */
export { Link } from './components/Link' /** Inline navigation with a native anchor. Pass `href`. */
/** @see [Component documentation](../docs/components/button.md) */
export type { LinkProps } from './components/Link'
/** @see [Component documentation](../docs/components/button.md) */
export { Button } from './components/Button' /** Action button or link with `href`. Use `tone="critical"` for destructive actions. */
/** @see [Component documentation](../docs/components/button.md) */
export type {
  ButtonProps,
  BaseButtonProps,
  ContentMode,
  SubmitMode,
  PriorityMode,
  UnderlineMode,
} from './components/Button'
/** @see [Component documentation](../docs/components/button.md) */
export { ButtonCopy } from './components/ButtonCopy' /** Clipboard button. `copyFrom` copies a region by HTML ID. `copyNode` copies an ancestor. Both keep HTML formatting. */
/** @see [Component documentation](../docs/components/button.md) */
export type { ButtonCopyProps } from './components/ButtonCopy'
export type { CopyTarget } from './components/copy-props'
/** @see [Component documentation](../docs/components/breadcrumbs.md) */
export { Breadcrumbs } from './components/Breadcrumbs'
/** @see [Component documentation](../docs/components/breadcrumbs.md) */
export type {
  BreadcrumbsProps,
  BreadcrumbItem,
  BreadcrumbLinkItem,
  BreadcrumbActionItem,
  BreadcrumbCopyItem,
  BreadcrumbSeparator,
  BreadcrumbTextSeparator,
} from './components/Breadcrumbs'
/** @see [Component documentation](../docs/components/icon.md) */
export { ICON_SHAPES, ICON_SYNONYMS } from './elements/a-icon.shapes'
/** @see [Component documentation](../docs/components/tooltip.md) */
export { Tooltip } from './components/Tooltip' /** Keep it mounted inside its trigger. It opens on hover or focus and closes on Escape. */
/** @see [Component documentation](../docs/components/tooltip.md) */
export type { TooltipProps } from './components/Tooltip'
/** @see [Component documentation](../docs/components/checkbox.md) */
export { Checkbox } from './components/Checkbox'
/** @see [Component documentation](../docs/components/checkbox.md) */
export type { CheckboxProps, CheckboxValue } from './components/Checkbox'
/** @see [Component documentation](../docs/components/switch.md) */
export { Switch } from './components/Switch'
/** @see [Component documentation](../docs/components/switch.md) */
export type { SwitchProps, SwitchChangeAttrs } from './components/Switch'
/** @see [Component documentation](../docs/components/menu.md) */
export { Menu } from './components/Menu'
/** @see [Component documentation](../docs/components/menu.md) */
export type { MenuProps } from './components/Menu'
/** @see [Component documentation](../docs/components/menu.md) */
export { MenuItem } from './components/MenuItem'
/** @see [Component documentation](../docs/components/menu.md) */
export type {
  MenuItemProps,
  MenuItemCommonProps,
  MenuItemLinkMode,
  MenuItemActionMode,
} from './components/MenuItem'
/** @see [Component documentation](../docs/components/menu.md) */
export { MenuItemCopy } from './components/MenuItemCopy' /** Clipboard menu item. `copyFrom` copies a region by HTML ID. */
/** @see [Component documentation](../docs/components/menu.md) */
export type { MenuItemCopyProps } from './components/MenuItemCopy'
/** @see [Component documentation](../docs/components/menu.md) */
export { MenuSeparator } from './components/MenuSeparator'
/** @see [Component documentation](../docs/components/menu.md) */
export type { MenuSeparatorProps } from './components/MenuSeparator'
/** @see [Component documentation](../docs/components/menu.md) */
export { MenuGroup } from './components/MenuGroup'
/** @see [Component documentation](../docs/components/menu.md) */
export type { MenuGroupProps } from './components/MenuGroup'
/** @see [Component documentation](../docs/components/expander.md) */
export { Expander } from './components/Expander' /** Collapse and expand content with this disclosure. Pair `open` with `onStateChange` for controlled state. */
/** @see [Component documentation](../docs/components/expander.md) */
export type { ExpanderProps } from './components/Expander'
/** @see [Component documentation](../docs/components/inspector.md) */
export { Inspector } from './components/Inspector'
/** @see [Component documentation](../docs/components/inspector.md) */
export type { InspectorProps, InspectorStateChangeDetail } from './components/Inspector'
/** @see [Component documentation](../docs/components/inspector.md) */
export { to_repr as inspectorRepr } from './inspector-core'
/** @see [Component documentation](../docs/components/inspector.md) */
export { inspectorPathKey, inspectorExpandToPath, inspectorSearch } from './inspector-core'
/** @see [Component documentation](../docs/components/inspector.md) */
export type { InspectorPath, InspectorPathSegment, InspectorMatch, InspectorMatcher, InspectorSearchResult } from './inspector-core'
/** @see [Component documentation](../docs/components/inspector.md) */
export type { CustomRepresentationVisitor as InspectorReprVisitor, SpanType as InspectorTokenType } from './inspector-core'
/** @see [Component documentation](../docs/components/input.md) */
export { Input } from './components/Input' /** Text field with a `label`. Pass `multiline` for a textarea or `rows` for a fixed row count. */
/** @see [Component documentation](../docs/components/input.md) */
export type { InputProps, InputChangeAttrs, InputFormValue } from './components/Input'
/** @see [Component documentation](../docs/components/slider.md) */
export { Slider } from './components/Slider' /** Slider for a numeric value or range. Use `onValueChange` for updates and `onValueCommit` for committed edits. */
/** @see [Component documentation](../docs/components/slider.md) */
export type { SliderProps, SliderMarker, SliderChangeAttrs, SliderRangeValue, SliderValue } from './components/Slider'
/** @see [Component documentation](../docs/components/input-date.md) */
export { Calendar } from './components/Calendar'
/** @see [Component documentation](../docs/components/input-date.md) */
export type { CalendarProps, CalendarChangeAttrs } from './components/Calendar'
/** @see [Component documentation](../docs/components/input-date.md) */
export { InputDate } from './components/InputDate'
/** @see [Component documentation](../docs/components/input-date.md) */
export type { InputDateProps, InputDateChangeAttrs } from './components/InputDate'
/** @see [Component documentation](../docs/components/input-time.md) */
export { InputTime } from './components/InputTime' /** Segmented time input. Read `value` (`HH:mm` or `''`) in the second argument to `onValueChange`. */
/** @see [Component documentation](../docs/components/input-time.md) */
export type { InputTimeProps, InputTimeChangeAttrs } from './components/InputTime'
/** @see [Component documentation](../docs/components/input-autocomplete.md) */
export { InputAutocomplete } from './components/InputAutocomplete'
/** @see [Component documentation](../docs/components/input-autocomplete.md) */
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
/** @see [Component documentation](../docs/components/radio.md) */
export { RadioGroup } from './components/RadioGroup'
/** @see [Component documentation](../docs/components/radio.md) */
export type { RadioGroupProps, RadioOption } from './components/RadioGroup'
/** @see [Component documentation](../docs/components/select.md) */
export { Select, optionsWithSelection } from './components/Select'
/** @see [Component documentation](../docs/components/select.md) */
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
/** @see [Component documentation](../docs/components/select-faceted.md) */
export { SelectFaceted } from './components/SelectFaceted'
/** @see [Component documentation](../docs/components/select-faceted.md) */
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
/** @see [Component documentation](../docs/components/tabs.md) */
export { Tabs } from './components/Tabs' /** Tab strip with `options`. Use `onActivate` for controlled selection or reselect. */
/** @see [Component documentation](../docs/components/tabs.md) */
export type { TabsProps, TabOption, TabsChangeAttrs } from './components/Tabs'
/** @see [Component documentation](../docs/components/tree.md) */
export { Tree, applyOpenRequest } from './components/Tree'
/** @see [Component documentation](../docs/components/tree.md) */
export type { TreeProps, TreeCommonProps, TreeItem, TreeItemWithId, TreeAction, TreeIndicator, TreeItemState, TreeStateChangeDetail, TreeItemMenuDetail } from './components/Tree'
/** @see [Component documentation](../docs/components/tree.md) */
export { TreeSearchBar } from './components/TreeSearchBar'
/** @see [Component documentation](../docs/components/tree.md) */
export type { TreeSearchBarProps } from './components/TreeSearchBar'
/** @see [Component documentation](../docs/components/tree.md) */
export { treeSearch, treeHighlight } from './components/tree-search'
/** @see [Component documentation](../docs/components/tree.md) */
export type { TreeSearchMatch, TreeSearchQuery } from './components/tree-search'
/** @see [Component documentation](../docs/components/tabs.md) */
export { TabList } from './components/TabList' /** Tab strip with `renderTab` and `renderAction` callbacks for app-owned markup. */
/** @see [Component documentation](../docs/components/tabs.md) */
export type { TabListItem, TabListProps, TabListTabProps } from './components/TabList'
/** @see [Component documentation](../docs/components/tabs.md) */
export { Tab } from './components/Tab' /** One tab. Pass the props from `TabList`'s `renderTab` callback. */
/** @see [Component documentation](../docs/components/tabs.md) */
export type { TabProps } from './components/Tab'
export type { TabActivateDetail } from './general_types'
/** @see [Component documentation](../docs/components/steps.md) */
export { Steps } from './components/Steps'
/** @see [Component documentation](../docs/components/steps.md) */
export type {
  StepsProps,
  StepMarker,
  StepMarkerState,
  StepOption,
  StepPriority,
  StepState,
  StepTone,
} from './components/Steps'
/** @see [Component documentation](../docs/components/tabs.md) */
export { TabPanel } from './components/TabPanel' /** Content for the tab with the same `value`. */
/** @see [Component documentation](../docs/components/tabs.md) */
export type { TabPanelProps } from './components/TabPanel'
/** @see [Component documentation](../docs/components/dialog.md) */
export { Dialog } from './components/Dialog'
/** @see [Component documentation](../docs/components/dialog.md) */
export type { DialogProps } from './components/Dialog'
/** @see [Component documentation](../docs/components/card.md) */
export { Card } from './components/Card' /** Content surface with `header`, `subtitle`, and `footer`. */
/** @see [Component documentation](../docs/components/card.md) */
export { CardLayout, CardHeader, CardBody, CardFooter } from './components/Card' /** Explicit card regions for custom headings, actions, and a scrolling body. */
/** @see [Component documentation](../docs/components/card.md) */
export type { CardProps, CardLayoutProps, CardHeaderProps, CardBodyProps } from './components/Card'
/** @see [Component documentation](../docs/components/banner.md) */
export { Banner } from './components/Banner' /** Inline Alert or status notice. Use `role="alert"` for urgent announcements and `dismissed` to control visibility. */
/** @see [Component documentation](../docs/components/banner.md) */
export type { BannerProps } from './components/Banner'
/** @see [Component documentation](../docs/components/toaster.md) */
export { Toast } from './components/Toast' /** App-owned notification JSX. Render a conditional Toast inside Toaster and remove it in onDismiss. */
/** @see [Component documentation](../docs/components/toaster.md) */
export type { ToastProps } from './components/Toast'
/** @see [Component documentation](../docs/components/toaster.md) */
export { Toaster, createToaster } from './components/Toaster' /** Notification region for JSX Toast children and messages from Toaster.manager. */
/** @see [Component documentation](../docs/components/toaster.md) */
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
