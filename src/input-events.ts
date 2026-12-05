// Shared by JSX wrappers and UI elements without registering any element.
export const CLEAR_TRIGGER = 'clearrequest'
export const CLEAR_CLICK_EVENT = 'clearclick'
export const CLEAR_INPUT_EVENT = 'clearinput'
export const INPUT_FORM_RESET_EVENT = 'inputformreset'

/** Submitted value independent of an Input's displayed text. Arrays submit
 * repeated entries under the field name; null omits the field. */
export type InputFormValue = string | number | boolean | readonly (string | number | boolean)[] | null

/** Native input or commit event. `currentTarget` is the field during the callback. */
export type InputValueEvent<T extends HTMLElement> = Event & { readonly currentTarget: T }

export function inputChangeAttrs(event: Event) {
  const field = event.target as (EventTarget & {
    value?: string
    name?: string
    validity?: ValidityState
    validationMessage?: string
  }) | null
  const value = field?.value ?? ''
  return {
    value,
    name: field?.name || undefined,
    empty: !value,
    valid: field?.validity?.valid,
    validationMessage: field?.validationMessage ?? '',
  }
}

export function ownsInputClearRequest(host: Element, event: Event): boolean {
  return event.composedPath().find(node => {
    const name = (node as Element)?.localName
    return name === 'a-input' || name === 'a-input-time'
  }) === host
}

/** @internal JSX property assignment need not reflect a value attribute.
 * The wrapper declares ownership, including release after SSR; raw elements use
 * attribute presence. Composed fields declare their outer owner's mode. */
export function inputValueIsControlled(host: Element): boolean {
  const mode = host.getAttribute('data-anta-value-mode')
  return mode === 'controlled' || (mode !== 'uncontrolled' && host.hasAttribute('value'))
}
