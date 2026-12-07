/** a-menu-item.impl.ts defines Anta components and their public types. */

import { HTMLElementBase } from '../anta_helpers'
import { installKeyActivation } from './key-activation'

declare global {
  interface Document {
    hasKeyListenerForAMenuItem?: boolean
  }
}

/**
 * `<a-menu-item>` — a single row inside an `<a-menu>`.
 *
 * No shadow DOM: its content (leading icon, label, trailing `kbd` /
 * chevron) is slotted light DOM, styled entirely from `a-menu-item.css`.
 * The element carries almost no logic — the parent `<a-menu>` owns
 * click delegation, keyboard navigation, and the close contract. This
 * class owns the active cursor state and ensures Enter / Space on a focused
 * item synthesizes a click (the single activation path through the menu's
 * click delegation).
 *
 * ARIA (`role="menuitem"`, `tabindex`, `aria-haspopup` on submenu parents) is
 * added by the `MenuItem` JSX wrapper, never here — the element must stay
 * re-renderable from any reactive engine, and a web component must not mutate
 * light DOM (it would desync the worker-thread reactive model that owns the
 * light tree). So submenu open state is NOT written to the parent's attributes
 * (no `aria-expanded`): the nested `a-menu` carries its own off-DOM
 * `:state(open)`, and the parent styles its open branch purely in CSS
 * (`a-menu-item:has(> a-menu:state(open))`, see `reflectOpen` there).
 *
 * Styling notes (`a-menu-item.css` ships comment-free):
 * - `a-menu-item:not(:defined)` is hidden against the pre-upgrade flash
 *   (items would render inline in the page before registration).
 * - The `--menu-item-*` custom properties are INTERNAL plumbing for the
 *   tone × dark matrix, not a public theming API: `--menu-item-color` is the
 *   text color and the hover/active tint mixes from `currentColor` at the
 *   `--menu-item-hover` / `--menu-item-active` percentages, so it tracks the
 *   tone for free (and toned rows don't read heavier than gray ones). Dark
 *   mode just raises the percentages.
 * - Focus ring mirrors a-button: 1px outline at +1px offset, sitting in the
 *   surface's 4px padding; pairs with the hover background so keyboard focus
 *   reads as tint + ring.
 * - Optical side padding (same idea as a-button): a non-only icon at an edge
 *   is trimmed ~2px on that side. Submenu items keep symmetric padding — the
 *   end-trim is scoped `:not([submenu])` — and the chevron / a trailing icon is
 *   instead nudged toward the edge with relative positioning (visual only, no
 *   reflow). The trim's `:not([submenu])` guard is why children (which include a
 *   submenu's nested `<a-menu>`) can render before the chevron without the
 *   chevron-as-last-child re-triggering the trim.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export class AMenuItemElement extends HTMLElementBase {
  private internals?: ElementInternals

  constructor() {
    super()
    // Custom-state carrier for the combobox cursor (see `active` below). No form
    // association — `attachInternals` is used only for `states`.
    this.internals = this.attachInternals?.()
  }

  /** The active (combobox) cursor. `a-menu` sets this **property** (never an
   *  attribute — no DOM mutation, same rule as `a-radio.selected`) as ArrowUp/Down
   *  move the cursor while focus stays in the filter input; the item mirrors it to
   *  `:state(active)` for CSS. Off-DOM, so a reactive re-render never churns it. */
  set active(on: boolean) {
    if (!this.internals) return
    if (on) this.internals?.states?.add('active')
    else this.internals?.states?.delete('active')
    // An autocomplete option uses the cursor as its selected state while DOM
    // focus stays in the field. Publish it off-DOM with the same property write.
    this.internals.ariaSelected = this.getAttribute('role') === 'option'
      ? (on ? 'true' : 'false')
      : null
  }
  get active(): boolean {
    return this.internals?.states?.has('active') ?? false
  }

  connectedCallback() {
    // One delegated keydown per document (mirrors a-button). Bind to this
    // item's OWN document (`this.doc`), not the module-global `document`: the
    // class may be defined in the parent page while the item lives in an
    // iframe (the docs playground), and a-menu binds its own listeners through
    // `this.doc`/`this.view` too — a parent-frame listener here would leave
    // Enter/Space activation dead for items rendered in another frame.
    ensureMenuItemKeyListener(this.doc)
  }
}

/** Both menu-item shapes the parent `<a-menu>` treats as one row: the
 *  `<a-menu-item>` custom element, and the native-anchor link variant
 *  (`<a data-anta-menu-item href>`) that `MenuItem` renders when given an `href`.
 *  Used for hit-testing (Enter/Space activation, arrow nav, close-on-select).
 * @see [Component documentation](../../docs/components/menu.md)
 */
export const MENU_ITEM_SELECTOR = 'a-menu-item, a[data-anta-menu-item]'

/** True for a custom menu row across independently compiled builds and realms.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export function isCustomMenuItem(el: EventTarget | null | undefined): el is AMenuItemElement {
  return isMenuItemEl(el) && el.localName === 'a-menu-item'
}

/** True for either menu-item shape (see `MENU_ITEM_SELECTOR`). Narrows an
 *  `EventTarget` / focused node to the row element.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export function isMenuItemEl(el: EventTarget | null | undefined): el is HTMLElement {
  return (
    !!el && (el as Node).nodeType === 1 &&
    (el as HTMLElement).matches(MENU_ITEM_SELECTOR)
  )
}

const INNER_CONTROL = [
  'button', 'a[href]', 'input', 'select', 'textarea', 'summary',
  'a-button', 'a-checkbox', 'a-input', 'a-input-time', 'a-radio', 'a-slider', 'a-switch',
  '[contenteditable]:not([contenteditable="false"])', '[tabindex]',
].join(', ')

/** Find the row that owns the gesture. Embedded controls own their activation.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export function menuRowForEvent(event: Event): HTMLElement | null {
  for (const node of event.composedPath()) {
    if (isMenuItemEl(node)) return node
    if ((node as Element).matches?.(INNER_CONTROL)) return null
  }
  return null
}

/** Install the one-per-document Enter/Space activation listener. Called from
 *  both `AMenuItemElement` and `AMenuElement` on connect, so a menu built only
 *  from link items (no `<a-menu-item>` ever upgrades) still gets keyboard
 *  activation. Idempotent per document.
 *
 *  Shares `installKeyActivation` with `<a-button>`: activation is on keyup.
 *  `.click()` on a link item navigates natively (honoring download / target);
 *  on the custom element it routes through the menu's click delegation — one
 *  path for both. (The combobox-filter Enter is a separate path handled by
 *  `a-menu`.) A slotted `<a-copy>` adds its own keydown pre-request when a row
 *  is a copy control — the menu item itself no longer carries copy behavior.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export function ensureMenuItemKeyListener(doc: Document) {
  if (doc.hasKeyListenerForAMenuItem) return
  installKeyActivation(doc, {
    keys: ['Enter', ' '],
    resolve: menuRowForEvent,
    blocked: (el) => el.hasAttribute('disabled'),
    activate: (el) => el.click(),
  })
  doc.hasKeyListenerForAMenuItem = true
}

/** @see [Component documentation](../../docs/components/menu.md) */
export function register_a_menu_item() {
  if (typeof customElements === 'undefined') return
  if (!customElements.get('a-menu-item')) {
    customElements.define('a-menu-item', AMenuItemElement)
  }
}
