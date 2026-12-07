/** Give applications control of tab markup while Anta manages interaction. */
import type { TabActivateDetail } from "../general_types"
import type { TabProps } from "./Tab"
import { useTabsStrip, type TabsProps } from "./Tabs"

/** An item in the ordered list of tabs. An application can add its own data.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabListItem {
  /** Unique identity. Match this value in a corresponding `TabPanel`. */
  value: string
  /** Skip this tab during keyboard navigation and block activation. */
  disabled?: boolean
  /** Accessible name for the optional close button. Provide `onClose` to render it. */
  closeLabel?: string
}

/** Pass these props to `Tab` in `renderTab`.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export type TabListTabProps = Pick<TabProps, "value" | "disabled" | "tabIndex" | "round" | "style">
  & { "aria-keyshortcuts"?: "Delete" }

/** Props for a tab list with application-defined tab labels and actions.
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export interface TabListProps<Item extends TabListItem = TabListItem>
  extends Omit<TabsProps, "options" | "value" | "defaultValue" | "onActivate" | "onClose"> {
  /** Items in visual and keyboard order. */
  items: readonly Item[]
  /** Controlled selected value. Use `onActivate` to accept a choice. */
  value?: Item["value"]
  /** Initial uncontrolled selection. Defaults to the first enabled item. */
  defaultValue?: Item["value"]
  /** Report a chosen tab, including activation of the already selected tab. */
  onActivate?: (value: Item["value"], detail: TabActivateDetail & { value: Item["value"] }) => void
  /** Handle a close request. Remove the item and apply the suggested value in controlled mode. */
  onClose?: (value: Item["value"], nextValue: Item["value"] | null) => void
  /** Render one `Tab` per item. Keep its supplied focus, disabled, and layout props. */
  renderTab: (item: Item, tabProps: TabListTabProps) => React.ReactNode
  /** Render an optional independent command beside each tab, outside the tablist.
   * The application owns the command and its disabled state. */
  renderAction?: (item: Item) => React.ReactNode
}

/**
 * Render tabs with custom labels and independent commands.
 * Anta handles selection and keyboard navigation. Pass `value` with
 * `onActivate` to control selection. Pass `defaultValue` for an initial
 * uncontrolled selection. By default, it starts on the first enabled item.
 *
 * @example
 * ```tsx
 * <TabList items={files} value={currentFile} onActivate={setCurrentFile}
 *   label="Open files"
 *   renderTab={(file, tabProps) => <Tab {...tabProps}>{file.name}</Tab>}
 *   renderAction={(file) => (
 *     <Button label="Pin" aria-label={`Pin ${file.name}`} onClick={() => pin(file)} />
 *   )}
 * />
 * ```
 * @see [Component documentation](../../docs/components/tabs.md)
 */
export function TabList<Item extends TabListItem>({
  items,
  onActivate,
  onClose,
  ...props
}: TabListProps<Item>) {
  const itemValue = (value: string | null): Item["value"] | null =>
    items.find((item) => item.value === value)?.value ?? null

  return useTabsStrip({
    ...props,
    items,
    composable: true,
    onActivate: onActivate && ((value, detail) => {
      const selected = itemValue(value)
      if (selected !== null) onActivate(selected, { ...detail, value: selected })
    }),
    onClose: onClose && ((value, nextValue) => {
      const closing = itemValue(value)
      if (closing !== null) onClose(closing, itemValue(nextValue))
    }),
  })
}
