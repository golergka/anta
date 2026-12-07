/** a-menu-separator.impl.ts defines Anta components and their public types. */

import { HTMLElementBase } from '../anta_helpers'

/**
 * `<a-menu-separator>` — a thin divider between groups of menu items.
 * No JS / no shadow DOM; styled entirely by `a-menu-separator.css`. The
 * trivial class exists only so importing this module registers the tag and
 * pulls its CSS along the granular entry point. `role="separator"` is added
 * by the `MenuSeparator` JSX wrapper. The hairline uses `--border-5` — the
 * most subtle border token, already mode-adaptive, so no `.dark` override.
 * @see [Component documentation](../../docs/components/menu.md)
 */
export class AMenuSeparatorElement extends HTMLElementBase {}

/** @see [Component documentation](../../docs/components/menu.md) */
export function register_a_menu_separator() {
  if (typeof customElements === 'undefined') return
  if (!customElements.get('a-menu-separator')) {
    customElements.define('a-menu-separator', AMenuSeparatorElement)
  }
}
