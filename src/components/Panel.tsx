/** Panel.tsx defines Anta components and their public types. */

import { useNativeEventProps } from '../native-event-props'
import { nativeStateChange, type StateChangeEvent } from '../anta_helpers'
import type { BaseProps, DOMEventHandlers, PanelState } from '../general_types'

/**
 * Panel scrolls within its parent and can maximize without remounting its children.
 * Give the parent a definite height to constrain scrolling in normal mode.
 * Use `variant="surface"` for a padded surface that grows with its content.
 *
 * @example Maximize and restore from a button inside Panel
 * ```tsx
 * <Panel>
 *   <Input label="Notes" />
 *   <Button label="Maximize or restore" data-custom-event="paneltoggle" />
 * </Panel>
 * ```
 * @see [Component documentation](../../docs/components/panel.md)
 */
export interface PanelProps extends BaseProps, DOMEventHandlers {
  /** Paint a bordered surface with padding. In normal layout, its height follows
   * the content. Set a maximum height to contain scrolling. */
  variant?: 'surface'
  /** Fill the browser viewport and contain keyboard focus within the panel.
   * When supplied, the application owns the state. */
  maximized?: boolean
  /** Initial viewport maximization for an uncontrolled panel, read once on connect. */
  defaultMaximized?: boolean
  /** Hide the document body's overflow while the panel is maximized.
   * @defaultValue false */
  noBodyScroll?: boolean
  /** Requested maximization change. Update `maximized` to accept a controlled
   * request, or prevent the event to veto an uncontrolled request. */
  onStateChange?: (event: CustomEvent, detail: { next: boolean; prev: boolean }) => void
}

type StateChangeDetail = { next: PanelState; prev: PanelState }

/** A scroll container that fills its parent and can maximize to the viewport.
 * Percentage height requires a parent with a defined height.
 * Inside another shadow root, load `@antadesign/anta/elements/a-panel.css`
 * there through a stylesheet link so its part rules can reach Panel.
 * @see [Component documentation](../../docs/components/panel.md)
 */
export const Panel = ({ variant, maximized, defaultMaximized, noBodyScroll, onStateChange, className, children, ...rest }: PanelProps) => {
  const events = useNativeEventProps({
    onstatechange: onStateChange ? (event: StateChangeEvent<StateChangeDetail>) => {
      const { event: native, detail, isOwn } = nativeStateChange<StateChangeDetail>(event)
      if (isOwn && detail) onStateChange(native, {
        next: detail.next === 'maximized',
        prev: detail.prev === 'maximized',
      })
    } : undefined,
  })
  return (
    <a-panel
      variant={variant}
      state={maximized === undefined ? undefined : maximized ? 'maximized' : 'normal'}
      default-state={maximized === undefined && defaultMaximized ? 'maximized' : undefined}
      no-body-scroll={noBodyScroll ? '' : undefined}
      {...events}
      class={className}
      {...rest}
    >
      {children}
    </a-panel>
  )
}
