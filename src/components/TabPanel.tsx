/** Project a Tabs panel and its optional strip association into light DOM. */
import type { BaseProps } from "../general_types"

/**
 * The panel becomes visible when its `value` matches the active tab.
 *
 * Use it as a direct child of `<Tabs>` to pair them automatically. If the panel
 * is in a separate layout region, pass the strip's `id` as `tabsId`.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabPanelProps extends BaseProps {
  /** Pairs this panel with the tab (`options` entry) of the same `value`. */
  value: string
  /** ID of the Tabs strip in the same document or shadow root. An unresolved ID keeps the panel hidden. */
  tabsId?: string
  /** How this panel hides while inactive: `display` (default — removed from layout
   *  and the a11y tree) or `visibility` (keeps its layout box, to measure it or
   *  avoid reflow). Both stay mounted; to *not render* an inactive panel, render it
   *  conditionally off a controlled `value` (see the Tabs docs).
   *  @defaultValue display */
  hideMode?: "display" | "visibility"
}

/** @see [Component documentation](../../docs/components/tabs.md) */
export const TabPanel = ({ value, tabsId, children, hideMode, className, style, ...rest }: TabPanelProps) => (
  <a-tabpanel
    value={value}
    tabs-id={tabsId}
    role="tabpanel"
    // 'display' is the implicit default — only the visibility variant needs the attr.
    hide-mode={hideMode === "visibility" ? "visibility" : undefined}
    class={className}
    style={style}
    {...rest}
  >
    {children}
  </a-tabpanel>
)
