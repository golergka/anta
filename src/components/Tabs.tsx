// Hooks come from the jsx-runtime indirection (configurable via `configure()`), not a
// hard `react` import — so a custom runtime resolves them. Tabs holds the active value
// only to render the strip's roving tabindex (like RadioGroup); the PANELS are
// self-managing `<a-tabpanel>` elements that read the active value from `<a-tabs>` and
// hide themselves — Tabs never reads or toggles them, so there's no child introspection
// (no `Children`/Fragment scan or component-identity matching), which keeps it compatible
// across React / Preact / custom runtimes and static SSR.
import { useNativeEventProps } from "../native-event-props"
import { customEventHandler, hasChildren, nativeStateChange, neutralToneAttr, optionPresentationAttrs, toneStyle, roundStyle, roundAttr, useSelectionMirror } from "../anta_helpers"
import type { BaseProps, OptionPresentationProps, TabActivateDetail, TabCloseDetail } from "../general_types"
import type { IconShape } from "../elements/a-icon.shapes"
import { Fragment, jsx, jsxs } from "../jsx-runtime"
import { Tab } from "./Tab"
import type { TabListItem, TabListProps, TabListTabProps } from "./TabList"

/** The element's `statechange` payload — `next`/`prev` are tab values (`null` = none). */
type StateDetail = { next: string | null; prev: string | null }
type StateChangeEvent = CustomEvent<StateDetail>

/** Snapshot passed as the 2nd argument to `onValueChange`.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabsChangeAttrs {
  value: string | null
}

/** One tab as a plain data object for the `options` array — the single source `Tabs`
 *  renders its strip from (like `RadioGroup`'s `options`). `Tabs` reads these fields to
 *  render the underlying `<a-tab>` (`tabindex`, `role`, and selection are all `Tabs`'
 *  job, published off-DOM by the element).
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabOption extends OptionPresentationProps {
  /** This tab's identity — pairs it with the `<TabPanel value="…">` of the same
   *  value, and the value reported by `onStateChange` / `onChange`. Unique per strip. */
  value: string
  /** Visible label. The string shorthand for the tab's content; for richer content
   *  pass `children` instead (`label` wins when both are set). */
  label?: React.ReactNode
  /** Tab content when you need more than a string — used if `label` is omitted. */
  children?: React.ReactNode
  /** Accessible name for this tab's close button, such as "Close Sales".
   *  The button appears when Tabs has an `onClose` handler. */
  closeLabel?: string
  /** Leading icon shape, rendered before the label. */
  icon?: IconShape
  /** Trailing icon shape, rendered after the label. */
  iconTrailing?: IconShape
  /** Fully-round just this tab's box. `<Tabs round>` rounds the whole strip
   *  (tabs + sliding indicator) instead. */
  round?: boolean
  /** Per-tab tone override, same vocabulary as `<Tabs tone>` — colors this one tab's
   *  label + icons (all priorities/modes, named or custom color) and, when it's the
   *  active tab, its indicator. The track keeps the strip's tone. For a **custom literal
   *  color** the sliding indicator can't adopt it (the shared moving element can't read
   *  a descendant's color), so a custom tone colors the label everywhere and the indicator
   *  only in `noslide`; the six **named**
   *  tones color both in every mode. Overrides the strip's `tone` for this tab.
   *  @defaultValue inherits the strip's `tone` */
  tone?: "neutral" | "brand" | "info" | "success" | "warning" | "critical" | (string & {})
  /** Prevent user activation of this tab. A disabled tab can still indicate
   *  the current selection. */
  disabled?: boolean
  /** Tooltip for this tab — a string or any node — shown **only when one of the
   *  tab's ellipsizing label parts is truncated** (tabs ellipsize when the strip
   *  overflows), so clipped content reveals its full text on hover while a tab that
   *  fits shows nothing. Rendered as a
   *  `truncatedOnly` `<Tooltip>` anchored to the tab. For an always-visible tooltip or
   *  other custom trigger content, use `children` with your own `<Tooltip>` instead. */
  tooltip?: React.ReactNode
}

/**
 * Props for the options-based tab strip.
 *
 * Use `TabList` and `Tab` from `@antadesign/anta` when the application renders
 * each label or supplies a separate command beside a tab. The command stays
 * outside the tablist. Pass the supplied props to `Tab` to keep keyboard focus.
 *
 * @example Custom tab labels and commands
 * ```tsx
 * <TabList items={files} label="Open files" defaultValue={files[0]?.value}
 *   renderTab={(file, props) => <Tab {...props}>{file.name}</Tab>}
 *   renderAction={(file) => (
 *     <Button label="Pin" aria-label={`Pin ${file.name}`} onClick={() => pin(file)} />
 *   )}
 * />
 * ```
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabsProps extends Omit<BaseProps, "onChange"> {
  /** Optional `<TabPanel value="…">` panels, one per tab value. Each is a
   *  self-managing `<a-tabpanel>` that shows itself when its `value` is the active
   *  tab. Omit them to use `Tabs` as a bare selectable strip. To place panels in a
   *  different layout region, pass its `tabsId` and this strip's matching `id`.
   *  To unmount an inactive panel, use a controlled `value` and render it conditionally. */
  children?: React.ReactNode
  /** The tabs, as a data array (the strip's single source). Each entry is a
   *  `TabOption` (`value`, `label` or `children`, `icon`, `iconTrailing`, `tone`,
   *  `disabled`, `closeLabel`, `round`, `className`, `style`). `className` and `style` land on
   *  that option's individual `<a-tab>`, not on the strip. */
  options?: TabOption[]
  /** Controlled active value — the tab `value` to mark selected (and, when a
   *  `<TabPanel value="…">` shares it, the panel to reveal). When set, you own
   *  selection: the strip renders exactly what this says, and a user pick only
   *  *requests* a change via `onStateChange` — apply it by updating this prop.
   *  Leave undefined (and use `defaultValue`) for uncontrolled. */
  value?: string
  /** Initial active value for the uncontrolled case. After first render `Tabs`
   *  owns selection itself. */
  defaultValue?: string
  /** Fired whenever the active tab changes — event-first. `detail` is
   *  `{ next, prev }` (values; `null` = none). Cancelable: `event.preventDefault()`
   *  vetoes it (uncontrolled), or in controlled mode answer by updating `value`. */
  onStateChange?: (event: StateChangeEvent, detail: StateDetail) => void
  /** Fired *after* the active tab changes — a native `change` event. */
  onChange?: (event: Event) => void
  /** Like `onChange`, but with a `{ value }` snapshot as the 2nd argument. */
  onValueChange?: (event: Event, attrs: TabsChangeAttrs) => void
  /** Reports the tab chosen by pointer or keyboard, even when selection has
   *  not changed yet. Use `onActivate={setValue}` to accept every choice in a
   *  controlled strip. Clicking or pressing Enter or Space on the active tab
   *  reports `reselected: true`. Keyboard navigation to another tab reports
   *  `reselected: false`. */
  onActivate?: (value: string, detail: TabActivateDetail) => void
  /** Handle a close request. Remove `value` from `options` to accept it.
   *  In controlled mode, set the active value to `nextValue` if it exists.
   *  In uncontrolled mode, Tabs updates selection after removal.
   *  @example `onClose={(value) => setViews(views => views.filter(view => view.value !== value))}` */
  onClose?: (value: string, nextValue: string | null) => void
  /** Focus entered the strip (any tab) — wired to `focusin` (focus lands on a tab,
   *  not the tablist). */
  onFocus?: (event: FocusEvent) => void
  /** Focus left the strip entirely — wired to `focusout`. */
  onBlur?: (event: FocusEvent) => void
  /** Accessible name for the tablist (`aria-label`). */
  label?: string
  /** Visual priority. `primary` is the raised pill on a recessed track (the
   *  segmented-control look); `secondary` keeps that sizing but drops the track, marking
   *  the selected tab with a subtle active background fill; `tertiary` is a bottom-underline
   *  indicator under the selected tab (no track, no rest line). `tone` colors `secondary` +
   *  `tertiary`; `primary` stays neutral.
   *  @defaultValue 'primary' */
  priority?: "primary" | "secondary" | "tertiary"
  /** Tone applied to the selected indicator/label, or any literal CSS color for a
   *  one-off custom tone (derived in oklch). Named tones track light/dark.
   *  @defaultValue 'neutral' */
  tone?: "neutral" | "brand" | "info" | "success" | "warning" | "critical" | (string & {})
  /** Size — small 24px · medium 28px · large 32px tall, matching Button's
   *  control heights and label line heights.
   *  @defaultValue 'medium' */
  size?: "small" | "medium" | "large"
  /** Layout + arrow-key axis. Horizontal ellipsizes labels when tabs overflow (scroll
   *  is opt-in via CSS); vertical stacks them.
   *  @defaultValue 'horizontal' */
  orientation?: "horizontal" | "vertical"
  /** Makes horizontal tabs share the available inline space equally.
   *  @defaultValue false */
  fill?: boolean
  /** Disable the sliding indicator. By default the selected-tab indicator animates
   *  between tabs (a single rectangle, via CSS anchor positioning); `noslide` paints it
   *  per tab so it snaps with no movement. (Browsers without anchor positioning get that
   *  per-tab paint automatically — `noslide` is the explicit opt-out.) */
  noslide?: boolean
  /** Fully-round the tabs, the sliding indicator, and the primary track.
   *  Applies strip-wide; a single tab's `round` rounds just that tab. A
   *  `number` (px) or CSS length string sets that radius on all three. */
  round?: boolean | number | string
  /** Disable the whole strip. */
  disabled?: boolean
}

/**
 * Tab strip with optional panels. Give each option a unique `value` and match
 * it to a `TabPanel` to display content for the selected tab.
 *
 * The strip and panels render as siblings. `className`, `id`, `style`, and extra
 * props apply to the strip. Panels use the preceding strip under the same parent
 * by default. Set `tabsId` on a panel to pair it with this strip by `id`.
 * Horizontal tabs stack in normal flow. Use a flex container to place a
 * vertical strip beside its panels. Other children also render as siblings.
 *
 * Pass `value` with `onActivate={setValue}` to accept every user choice.
 * Use `onStateChange` to handle cancelable selection requests. Use
 * `defaultValue` for an initial uncontrolled selection.
 * Panels are optional when the app renders the selected content itself.
 *
 * For closable tabs, set a `closeLabel` on each dismissible option and remove
 * that option in `onClose`. Tabs restores keyboard focus after removal.
 *
 * See [Install and configure](https://anta.design/install/) for runtime setup.
 *
 * @example
 * ```tsx
 * <Tabs
 *   defaultValue="account"
 *   label="Settings"
 *   options={[
 *     { value: "account", label: "Account", icon: "user" },
 *     { value: "security", label: "Security" },
 *   ]}
 * >
 *   <TabPanel value="account"><AccountForm /></TabPanel>
 *   <TabPanel value="security"><SecurityForm /></TabPanel>
 * </Tabs>
 * ```
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export const Tabs = ({ options, ...props }: TabsProps) =>
  useTabsStrip({ ...props, items: options ?? [], renderTab: renderOption })

function renderOption(option: TabOption, tabProps: TabListTabProps) {
  const { className, style, ...attrs } = optionPresentationAttrs(option)
  return Tab({
    ...attrs,
    ...tabProps,
    key: option.value,
    className,
    style: tabProps.style ? { ...tabProps.style, ...style } : style,
    round: tabProps.round ?? option.round,
    tone: option.tone,
    icon: option.icon,
    iconTrailing: option.iconTrailing,
    label: option.label,
    tooltip: option.tooltip,
    children: option.children,
  })
}

/** @internal Project both public tab-list APIs onto the same strip and events.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export function useTabsStrip<Item extends TabListItem>({
  composable,
  children,
  items,
  renderTab,
  renderAction,
  value,
  defaultValue,
  onStateChange,
  onChange,
  onValueChange,
  onActivate,
  onClose,
  onFocus,
  onBlur,
  label,
  priority,
  tone,
  size,
  orientation,
  fill,
  noslide,
  round,
  disabled,
  className,
  style,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: Omit<TabsProps, "options"> & Pick<TabListProps<Item>, "items" | "renderTab" | "renderAction">
  & { composable?: boolean }) {
  const controlled = value !== undefined
  const firstEnabled = disabled ? undefined : items.find((item) => !item.disabled)
  const initialValue = defaultValue ?? (composable ? firstEnabled?.value : undefined)
  const [currentValue, setInternalValue] = useSelectionMirror(value, initialValue)

  // Values are a tab's identity — duplicates make selection ambiguous. Warn (only ever
  // fires on the bug itself), matching RadioGroup / a-input's bare console.warn.
  const seen = new Set<string>()
  for (const t of items) {
    if (seen.has(t.value))
      console.warn(`[anta] <Tabs> duplicate option value=${JSON.stringify(t.value)} — values must be unique.`)
    seen.add(t.value)
  }

  const onstatechange = (e: StateChangeEvent) => {
    const { event, detail } = nativeStateChange<StateDetail>(e)
    if (!detail) return
    onStateChange?.(event, detail)
    if (controlled) return
    if (event.defaultPrevented) return
    setInternalValue(detail.next ?? undefined)
  }

  const onchange =
    onChange || onValueChange
      ? (e: Event) => {
          onChange?.(e)
          onValueChange?.(e, { value: (e.currentTarget as any)?.value ?? null })
        }
      : undefined

  const ontabclose = customEventHandler<TabCloseDetail>(
    onClose && ((_event, { value, nextValue }) => onClose(value, nextValue)),
  )
  const ontabactivate = customEventHandler<TabActivateDetail>(
    onActivate && ((_event, detail) => onActivate(detail.value, detail)),
  )
  const events = useNativeEventProps({
    onstatechange,
    onchange,
    ontabactivate,
    ontabclose,
    onfocusin: onFocus,
    onfocusout: onBlur,
  })

  const vertical = orientation === "vertical"
  const focusValue =
    currentValue != null && items.some((item) =>
      item.value === currentValue && (!composable || (!disabled && !item.disabled)))
      ? currentValue
      : firstEnabled?.value
  const customActions = renderAction ? items.map((item) => {
    const action = renderAction(item)
    return typeof action !== "boolean" && hasChildren(action) ? action : null
  }) : []
  const hasCustomActions = customActions.some((action) => action != null)
  const hasActionLayout = !!onClose || hasCustomActions
  const separateTablist = composable || hasActionLayout
  const listAttributes = {
    "aria-label": (ariaLabel as string | undefined) ?? label,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-orientation": vertical ? "vertical" as const : undefined,
    "aria-disabled": disabled ? "true" as const : undefined,
  }
  const columns: string[] = []
  const renderedItems = items.map((item, index) => {
    const tabDisabled = disabled || item.disabled
    const action = customActions[index]
    const closeLabel = onClose && item.closeLabel?.trim()
    const column = hasActionLayout && !vertical
      ? columns.push(fill ? "minmax(0, 1fr)" : "minmax(0, max-content)")
      : 0
    const closeColumn = closeLabel ? (vertical ? 2 : columns.push("max-content")) : 0
    const actionColumn = action != null
      ? (vertical ? (closeColumn ? 3 : 2) : columns.push("max-content"))
      : 0
    const row = index + 1
    const tabPosition = hasActionLayout ? (vertical
      ? { gridRow: row, gridColumn: closeColumn || actionColumn ? 1 : "1 / -1" }
      : { gridColumn: column })
      : undefined
    const tab = renderTab(item, {
      value: item.value,
      disabled: tabDisabled,
      tabIndex: item.value === focusValue ? 0 : -1,
      "aria-keyshortcuts": closeLabel && !tabDisabled ? "Delete" : undefined,
      round: roundAttr(round) === "" ? true : undefined,
      style: tabPosition,
    })
    const close = closeLabel ? (
      <button
        key={item.value}
        type="button"
        data-anta-tab-close={item.value}
        aria-label={closeLabel}
        disabled={tabDisabled}
        style={vertical ? { gridColumn: closeColumn, gridRow: row } : { gridColumn: closeColumn }}
      >
        <span aria-hidden="true">×</span>
      </button>
    ) : null
    const command = action != null ? (
      <span
        data-anta-tab-action=""
        style={vertical ? { gridColumn: actionColumn, gridRow: row } : { gridColumn: actionColumn }}
      >
        {action}
      </span>
    ) : null
    if (!composable) return { tab, actions: close }
    return {
      tab: jsx(Fragment, { children: tab }, item.value) as React.ReactNode,
      actions: close || command
        ? jsxs(Fragment, { children: [close, command] }, item.value) as React.ReactNode
        : null,
    }
  })
  const layoutStyle = !hasActionLayout || items.length === 0 ? style : {
    ...style,
    ["--_tabs-close-layout" as string]: "grid",
    ...(vertical
      ? {
          gridTemplateRows: `repeat(${items.length}, auto)`,
          ...(hasCustomActions && onClose ? { gridTemplateColumns: "minmax(0, 1fr) auto auto" } : {}),
        }
      : { gridTemplateColumns: columns.join(" ") }),
  } as React.CSSProperties

  const strip = (
    <a-tabs
      role="tablist"
      {...(separateTablist ? {} : listAttributes)}
      // Controlled → drive the element's `state`. Uncontrolled → seed `default-state`
      // and let the ELEMENT own selection (off-DOM via each tab's `selected` property)
      // — so the strip works even unhydrated or hand-assembled. Either way the panels
      // read the value from here, and the wrapper's mirror (kept current via
      // `onstatechange`) feeds the roving `tabindex`.
      state={controlled ? value : undefined}
      default-state={!controlled ? initialValue : undefined}
      priority={priority && priority !== "primary" ? priority : undefined}
      tone={neutralToneAttr(tone)}
      size={size && size !== "medium" ? size : undefined}
      orientation={vertical ? "vertical" : undefined}
      fill={fill ? "" : undefined}
      noslide={noslide ? "" : undefined}
      round={roundAttr(round)}
      disabled={disabled ? "" : undefined}
      {...events}
      // Focus lands on a tab, not the tablist — report via bubbling focusin/focusout.
      class={className}
      id={id}
      style={roundStyle(round, "--tabs-round", toneStyle(tone, "--tabs-tone-source", layoutStyle))}
      {...rest}
      {...(separateTablist ? { role: "group" } : {})}
      {...(composable ? { "data-anta-roving-focus": "" } : {})}
    >
      {separateTablist ? (
        <>
          {/* Commands share the strip layout and sit outside the ARIA tablist. */}
          {renderedItems.length > 0 && (
            <a-tabs-list role="tablist" {...listAttributes}>{renderedItems.map(item => item.tab)}</a-tabs-list>
          )}
          {renderedItems.map(item => item.actions)}
        </>
      ) : renderedItems.map(item => item.tab)}
    </a-tabs>
  )

  // The strip and its panels (any children) render as flat siblings — no wrapper element,
  // so the `class` / `id` / `style` / `rest` above land on the strip, the one consistent
  // root. Arranging the strip relative to its panels is the consumer's job: a horizontal
  // strip stacks above the panels in normal flow; for a vertical strip beside them, wrap
  // `<Tabs>` in your own flex container (see the docs). Panels use the preceding
  // sibling strip by default. A panel in another region can use the strip's id.
  // The inert end marker lets a panel skip a nested Tabs group when searching
  // backward for its own strip.
  return (
    <>
      {strip}
      {children}
      <template data-anta-tabs-end="" />
    </>
  )
}
