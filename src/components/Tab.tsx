/** Render the label and host of a single selectable tab. */
import { roundAttr, toneStyle, wrapLabel } from "../anta_helpers"
import type { BaseProps, DOMEventHandlers } from "../general_types"
import type { TabOption } from "./Tabs"
import { Tooltip } from "./Tooltip"

/** Presentation and focus props for a tab rendered by `TabList`.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabProps extends BaseProps, DOMEventHandlers, Omit<TabOption, "closeLabel"> {}

/**
 * Render one tab inside a `TabList`. Spread the props received by
 * `renderTab` so the list can manage focus, disabled state, and layout.
 * Use `label` for a simple label or children for custom markup.
 * Place buttons and other independent controls in `renderAction`.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export const Tab = ({
  value,
  disabled,
  tabIndex = -1,
  tone,
  round,
  icon,
  iconTrailing,
  tooltip,
  label,
  children,
  className,
  style,
  ...rest
}: TabProps) => (
  <a-tab
    {...rest}
    role="tab"
    value={value}
    aria-disabled={disabled ? "true" : undefined}
    tabIndex={tabIndex}
    disabled={disabled ? "" : undefined}
    tone={tone || undefined}
    round={roundAttr(round)}
    class={className}
    style={toneStyle(tone, "--tabs-tone-source", style)}
  >
    {icon && <a-icon shape={icon} aria-hidden="true" />}
    {wrapLabel(label != null ? label : children, "a-tab-label")}
    {iconTrailing && <a-icon shape={iconTrailing} aria-hidden="true" />}
    {tooltip != null && tooltip !== "" ? <Tooltip truncatedOnly>{tooltip}</Tooltip> : null}
  </a-tab>
)
