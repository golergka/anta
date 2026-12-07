/** Toaster.tsx defines Anta components and their public types. */

import type { BaseProps } from "../general_types"
import { useMemo, useSyncExternalStore } from "../jsx-runtime"
import { createToaster, type Toaster as ToasterStore, type ToastEntry } from "../toaster"
import { Banner } from "./Banner"
import { authoredToastProps } from "./Toast"
import { useNativeEventProps } from "../native-event-props"
import { nativeStateChange, isDOMNode } from "../anta_helpers"

/** @see [Component documentation](../../docs/components/toaster.md) */
export interface ToasterProps extends BaseProps {
  /** The store this region renders. Omit to bind the default store driven by
   *  `Toaster.manager`; pass a `createToaster()` for an isolated region. */
  toaster?: ToasterStore
  /** Accessible label for the region landmark.
   *  @defaultValue 'Notifications' */
  label?: string
  /** App-owned `Toast` children. The region also renders its store entries. */
  children?: React.ReactNode
}

/** One rendered toast. Calls the entry's render function and routes the result by
 *  type: a real DOM node goes to the element via the `content` property (the
 *  element slots it); a bare string / number is wrapped in a dismissible `Banner`
 *  (so a plain-text toast gets a surface and a working ✕ for free); everything
 *  else (JSX) is rendered as a child by the reconciler. Memoized on `rev` so the
 *  render runs once per in-place change (stable identity for a DOM node, no churn
 *  for JSX). */
const ToastItem = ({ entry, store }: { entry: ToastEntry; store: ToasterStore }) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- content is a function of id+rev only
  const content = useMemo(() => entry.render(entry.id), [entry.id, entry.rev])
  const isNode = isDOMNode(content)
  const isText = typeof content === "string" || typeof content === "number"
  const toast = authoredToastProps(content)
  const eventProps = useNativeEventProps({
    ondismiss: (event: CustomEvent) => {
      if (!nativeStateChange(event).isOwn) return
      store.remove(entry.id)
      toast?.onDismiss?.()
    },
  })

  const politeness = entry.politeness ?? toast?.politeness
  const common = {
    slot: entry.placement,
    duration: entry.duration ?? toast?.duration,
    leaving: entry.leaving || toast?.leaving ? "" : undefined,
    rev: entry.rev,
    // Opt-in per-toast announcement. role=status/alert (not a bare aria-live) so
    // it announces when inserted — a plain aria-live region must pre-exist before
    // its content changes, which a freshly-added toast can't satisfy. Omitted (no
    // announcement) unless requested.
    role: politeness === "assertive" ? "alert" : politeness === "polite" ? "status" : undefined,
    // Fires after the exit animation; that's when the entry actually leaves.
    ...eventProps,
  } as const

  if (toast) {
    const { children, className, placement, duration, politeness, leaving, onDismiss, ...rest } = toast
    return <a-toast class={className} {...rest} {...common}>{children}</a-toast>
  }
  if (isNode) return <a-toast {...common} content={content as Node} />
  if (isText)
    // Controlled (`dismissed={false}`) so the ✕ only *requests* — the toast owns
    // the exit animation, no double collapse. onDismiss (fired by the ✕ or any
    // `data-banner-dismiss` action) removes the toast.
    return (
      <a-toast {...common}>
        <Banner
          round
          message={content as string | number}
          dismissed={false}
          onDismiss={() => store.dismiss(entry.id)}
        />
      </a-toast>
    )
  return <a-toast {...common}>{content as React.ReactNode}</a-toast>
}

/**
 * `<Toaster>` is the mounted notification region. Keep one mounted in your
 * app. Render conditional `Toast` children for notifications you own in JSX,
 * or add notifications through `Toaster.manager` or a supplied store.
 *
 * Announcement is opt-in **per toast** (`add(render, { politeness })`), not a
 * blanket live region on the whole toaster.
 *
 * If you import Toaster from the package root, load
 * `@antadesign/anta/elements` in your browser entry.
 * For granular setup, load `@antadesign/anta/elements/a-toaster` and
 * `@antadesign/anta/elements/a-toast`. If you pass plain text to the store,
 * also load `@antadesign/anta/elements/a-banner` for dismissible notifications.
 *
 * @example
 * ```tsx
 * <Toaster />   // mount once, keep it mounted
 *
 * // A bare string is auto-wrapped in a dismissible Banner:
 * Toaster.manager.add(() => 'Saved', { placement: 'bottom-right' })
 *
 * // Or toast a Banner yourself and wire its dismiss to the toast:
 * Toaster.manager.add((id) => (
 *   <Banner tone="success" message="Saved" onDismiss={() => Toaster.manager.dismiss(id)} />
 * ))
 * ```
 */
const ToasterImpl = ({
  toaster,
  label = "Notifications",
  className,
  style,
  children,
  ...rest
}: ToasterProps) => {
  const store = toaster ?? getDefaultStore()
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)

  return (
    <a-toaster role="region" aria-label={label} class={className} style={style} {...rest}>
      {entries.map((entry) => (
        <ToastItem key={entry.id} entry={entry} store={store} />
      ))}
      {children}
    </a-toaster>
  )
}

// Lazy default store, exposed as `Toaster.manager`. A getter keeps it from being
// created at import — and out of SSR module state — until first use.
let defaultStore: ToasterStore | undefined
const getDefaultStore = () => (defaultStore ??= createToaster())

/**
 * Render app-owned JSX with `<Toaster>{visible && <Toast onDismiss={hide}>…</Toast>}</Toaster>`.
 * For notifications outside JSX, call `Toaster.manager.add(render, opts)`.
 * @see [Component documentation](../../docs/components/toaster.md)
 */
export const Toaster = ToasterImpl as typeof ToasterImpl & {
  /** The default toast store, bound to a `<Toaster>` mounted with no `toaster`. */
  readonly manager: ToasterStore
}
Object.defineProperty(Toaster, "manager", { get: getDefaultStore, enumerable: true })

/** @see [Component documentation](../../docs/components/toaster.md) */
export { createToaster } from "../toaster"
/** @see [Component documentation](../../docs/components/toaster.md) */
export type {
  Toaster as ToasterManager,
  ToastOptions,
  ToastPlacement,
  ToastContent,
  ToastRender,
} from "../toaster"
