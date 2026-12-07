/** a-menu-group.impl.ts defines Anta components and their public types. */

import { HTMLElementBase } from '../anta_helpers'

/**
 * `<a-menu-group>` — a titled section grouping related menu items.
 * No JS / no shadow DOM; styled by `a-menu-group.css`. The group's heading
 * is a non-focusable `<a-menu-group-label>` child rendered by the
 * `MenuGroup` JSX wrapper; `role="group"` + `aria-label` are added there too.
 * Keyboard navigation in `<a-menu>` flattens items across group boundaries,
 * skipping the heading.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export class AMenuGroupElement extends HTMLElementBase {}

/** @see [Component documentation](../../docs/components/menu.md) */
export function register_a_menu_group() {
  if (typeof customElements === 'undefined') return
  if (!customElements.get('a-menu-group')) {
    customElements.define('a-menu-group', AMenuGroupElement)
  }
}
