/**
 * Barrel: registers ALL Anta custom elements (the convenience path).
 *
 * Each element with browser behavior self-registers and imports its own CSS when loaded,
 * so re-exporting them here (which evaluates each module) registers the whole
 * set + injects every element's CSS. Importing this barrel for side effects —
 * `import '@antadesign/anta/elements'` — gives you everything.
 *
 * To reduce bundle size, import only the element(s) you use:
 *   import '@antadesign/anta/elements/a-tooltip'   // registers a-tooltip + its CSS, nothing else
 * That granular path pulls in only that element's code and CSS, nothing else.
 * Entries for structural tags and composed layouts import only CSS and do not
 * register custom elements. Load their nested browser elements separately.
 *
 * Must only be imported client-side — registration is guarded against missing
 * `customElements` (SSR), but there's no reason to load it server-side.
 * @see [Component documentation](../../docs/components/avatar.md)
 */
export { AAvatarElement, register_a_avatar } from './a-avatar'
import './a-progress.css'
/** @see [Component documentation](../../docs/components/loader.md) */
export { ALoaderElement, register_a_loader } from './a-loader'
/** @see [Component documentation](../../docs/components/text.md) */
export { ATextElement, register_a_text } from './a-text'
/** @see [Component documentation](../../docs/components/box.md) */
export { ABoxElement, register_a_box } from './a-box'
/** @see [Component documentation](../../docs/components/capture.md) */
export { ACaptureElement, register_a_capture } from './a-capture'
/** @see [Component documentation](../../docs/components/panel.md) */
export { APanelElement, register_a_panel } from './a-panel'
/** @see [Component documentation](../../docs/components/icon.md) */
export { AIconElement, register_a_icon } from './a-icon'
/** @see [Component documentation](../../docs/components/button.md) */
export { AButtonElement, register_a_button } from './a-button'
/** @see [Component documentation](../../docs/components/button.md) */
export { ACopyElement, register_a_copy } from './a-copy'
/** @see [Component documentation](../../docs/components/checkbox.md) */
export { ACheckboxElement, register_a_checkbox } from './a-checkbox'
/** @see [Component documentation](../../docs/components/switch.md) */
export { ASwitchElement, register_a_switch } from './a-switch'
/** @see [Component documentation](../../docs/components/expander.md) */
export { AExpanderElement, register_a_expander } from './a-expander'
/** @see [Component documentation](../../docs/components/tooltip.md) */
export { ATooltipElement, register_a_tooltip } from './a-tooltip'
/** @see [Component documentation](../../docs/components/input.md) */
export { AInputElement, register_a_input } from './a-input'
/** @see [Component documentation](../../docs/components/slider.md) */
export { ASliderElement, register_a_slider } from './a-slider'
/** @see [Component documentation](../../docs/components/input-time.md) */
export { AInputTimeElement, register_a_input_time } from './a-input-time'
/** @see [Component documentation](../../docs/components/input-date.md) */
export { ACalendarElement, register_a_calendar } from './a-calendar'
/** @see [Component documentation](../../docs/components/radio.md) */
export { ARadioElement, register_a_radio } from './a-radio'
/** @see [Component documentation](../../docs/components/radio.md) */
export { ARadioGroupElement, register_a_radio_group } from './a-radio-group'
/** @see [Component documentation](../../docs/components/menu.md) */
export { AMenuElement, register_a_menu } from './a-menu'
/** @see [Component documentation](../../docs/components/menu.md) */
export { AMenuItemElement, register_a_menu_item } from './a-menu-item'
/** @see [Component documentation](../../docs/components/menu.md) */
export { AMenuSeparatorElement, register_a_menu_separator } from './a-menu-separator'
/** @see [Component documentation](../../docs/components/menu.md) */
export { AMenuGroupElement, register_a_menu_group } from './a-menu-group'
/** @see [Component documentation](../../docs/components/tabs.md) */
export { ATabElement, register_a_tab } from './a-tab'
/** @see [Component documentation](../../docs/components/tabs.md) */
export { ATabsElement, register_a_tabs } from './a-tabs'
/** @see [Component documentation](../../docs/components/tabs.md) */
export { ATabPanelElement, register_a_tabpanel } from './a-tabpanel'
/** @see [Component documentation](../../docs/components/dialog.md) */
export { ADialogElement, register_a_dialog } from './a-dialog'
import './a-card.css'
/** @see [Component documentation](../../docs/components/banner.md) */
export { ABannerElement, register_a_banner } from './a-banner'
import './a-inspector.css'
/** @see [Component documentation](../../docs/components/tree.md) */
export { ATreeElement, register_a_tree } from './a-tree'
/** @see [Component documentation](../../docs/components/tree.md) */
export type { TreeNavigateDetail, TreeItemMenuDetail } from './a-tree'
/** @see [Component documentation](../../docs/components/tree.md) */
export { ATreeItemElement, register_a_tree_item } from './a-tree-item'
/** @see [Component documentation](../../docs/components/tree.md) */
export type { TreeItemOpenState, TreeScope, TreeItemStateChangeDetail } from './a-tree-item'
/** @see [Component documentation](../../docs/components/toaster.md) */
export { AToasterElement, register_a_toaster } from './a-toaster'
/** @see [Component documentation](../../docs/components/toaster.md) */
export { AToastElement, register_a_toast } from './a-toast'

import './a-title.css'
import './a-tag.css'
import './a-link.css'
import '../components/Breadcrumbs.css'
import '../components/InputDate.css'
import '../components/Select.css'
import './a-select.css'
import '../components/Steps.css'
