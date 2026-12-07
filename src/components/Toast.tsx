/** Expose the native toast lifecycle to app-owned JSX notifications. */
import { nativeStateChange } from "../anta_helpers"
import type { BaseProps } from "../general_types"
import { Fragment, useLayoutEffect, useState } from "../jsx-runtime"
import { useNativeEventProps } from "../native-event-props"
import type { ToastOptions, ToastPlacement } from "../toaster"

/** App-owned notification content for a Toaster region.
 * @see [Component documentation](../../docs/components/toaster.md)
 */
export interface ToastProps extends Omit<BaseProps, "slot"> {
  /** Placement in the surrounding Toaster.
   * @defaultValue "bottom-right" */
  placement?: ToastPlacement
  /** Time before automatic dismissal in milliseconds. Use `Infinity` to
   * keep the toast until dismissed. Hover and keyboard focus pause the timer.
   * Mount a new toast to start a fresh timer.
   * @defaultValue 5000 */
  duration?: number
  /** How a screen reader announces this notification. Omit to avoid an announcement. */
  politeness?: ToastOptions["politeness"]
  /** Start the exit animation from app state. Keep the toast mounted until `onDismiss`. */
  leaving?: boolean
  /** Remove this toast from app state after its exit animation completes. */
  onDismiss: () => void
}

/**
 * A notification whose JSX and presence belong to your app. Render it inside
 * `Toaster`. Supply the content and use `data-toast-dismiss` on a control
 * that should close the whole notification.
 *
 * @example
 * ```tsx
 * <Toaster>
 *   {visible && (
 *     <Toast duration={Infinity} onDismiss={() => setVisible(false)}>
 *       <Banner message="Changes saved" closable={false}
 *         actions={<Button label="Dismiss" data-toast-dismiss />} />
 *     </Toast>
 *   )}
 * </Toaster>
 * ```
 * @see [Component documentation](../../docs/components/toaster.md)
 */
export const Toast = ({
  children, placement = "bottom-right", duration, politeness, leaving,
  onDismiss, className, ...rest
}: ToastProps) => {
  const events = useNativeEventProps({
    ondismiss: (event: CustomEvent) => {
      if (nativeStateChange(event).isOwn) onDismiss()
    },
  })
  const [mounted, setMounted] = useState(false)
  useLayoutEffect(() => setMounted(true), [])

  return (
    <a-toast
      class={className}
      {...rest}
      slot={placement}
      duration={duration === undefined ? undefined : String(duration)}
      role={politeness === "assertive" ? "alert" : politeness === "polite" ? "status" : undefined}
      leaving={leaving ? "" : undefined}
      data-anta-defer-toast={mounted && events.ondismiss ? undefined : ""}
      {...events}
    >
      {children}
    </a-toast>
  )
}

const toastComponent = Symbol.for('anta.toast.component')
Object.defineProperty(Toast, toastComponent, { value: true })

/** @internal Read a returned Toast without evaluating a renderer's element.
 * @see [Component documentation](../../docs/components/toaster.md)
 */
export function authoredToastProps(element: unknown): ToastProps | undefined {
  if (typeof element !== 'object' || element === null || !('type' in element) || !('props' in element)) return
  const { type, props } = element
  if (typeof props !== 'object' || props === null) return
  if (typeof type === 'function' && toastComponent in type) return props as ToastProps
  if (type === Fragment && 'children' in props) {
    const { children } = props
    if (Array.isArray(children) && children.length !== 1) return
    return authoredToastProps(Array.isArray(children) ? children[0] : children)
  }
}
