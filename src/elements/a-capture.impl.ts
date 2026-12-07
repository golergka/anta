/** a-capture.impl.ts defines Anta components and their public types. */

import { HTMLElementBase } from '../anta_helpers'
import { CAPTURE_INPUT_ATTRIBUTES, disconnectCaptureInput, syncCaptureInput } from './capture-input'

/** A light-DOM input surface with no enabled capabilities by default.
 * @see [Component documentation](../../docs/components/capture.md)
 */
export class ACaptureElement extends HTMLElementBase {
  static observedAttributes = CAPTURE_INPUT_ATTRIBUTES

  connectedCallback() {
    syncCaptureInput(this)
  }

  disconnectedCallback() {
    disconnectCaptureInput(this)
  }

  attributeChangedCallback(name: string) {
    syncCaptureInput(this, name)
  }
}

/** @see [Component documentation](../../docs/components/capture.md) */
export function register_a_capture() {
  if (typeof customElements === 'undefined') return
  if (!customElements.get('a-capture')) customElements.define('a-capture', ACaptureElement)
}
