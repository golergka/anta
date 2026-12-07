// Render an inline Anta link with the native anchor's navigation and attributes.

/** Native anchor props with a required navigation destination.
 * @see [Component documentation](../../docs/components/button.md)
 */
export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
}

/**
 * Inline navigation link. The browser handles keyboard activation, navigation,
 * and downloads. Load `bundle.css`, or load `tokens.css` and
 * `elements/a-link.css` for the granular styles.
 *
 * @example
 * ```tsx
 * <Link href="/docs">Read the documentation</Link>
 * ```
 * @see [Component documentation](../../docs/components/button.md)
 */
export function Link({ href, children, ...attributes }: LinkProps) {
  return <a {...attributes} data-anta="link" href={href}>{children}</a>
}
