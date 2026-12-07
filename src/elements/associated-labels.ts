/** Track native label associations for form controls rendered in shadow DOM. */

type LabelRoot = Document | ShadowRoot

const observations = new WeakMap<LabelRoot, {
  observer: MutationObserver
  refresh: Set<() => void>
}>()

export function associatedLabels(host: HTMLElement, internals: ElementInternals | undefined): Element[] {
  if (!internals) return []
  const root = host.getRootNode()
  if ('host' in root) {
    // Firefox can keep a stale labels list after `for` changes in a shadow root.
    return Array.from((root as ShadowRoot).querySelectorAll('label')).filter(label => label.control === host)
  }
  return Array.from(internals.labels ?? []) as Element[]
}

function containsLabel(node: Node) {
  if (node.nodeType !== 1) return false
  const element = node as Element
  return element.localName === 'label' || element.querySelector('label') !== null
}

function mayChangeLabels({ type, target, attributeName, addedNodes, removedNodes }: MutationRecord) {
  if (type === 'attributes') {
    return attributeName === 'id' || (target as Element).localName === 'label'
  }
  return (target as Element).closest?.('label') != null ||
    Array.from(addedNodes).some(containsLabel) || Array.from(removedNodes).some(containsLabel)
}

export function observeAssociatedLabels(
  host: HTMLElement,
  internals: ElementInternals | undefined,
  usesNativeLabel: () => boolean,
  onChange: () => void,
) {
  const root = host.getRootNode() as LabelRoot
  const Observer = host.ownerDocument.defaultView?.MutationObserver
  if (!internals || !Observer || !host.isConnected) return

  let observation = observations.get(root)
  if (!observation) {
    const refresh = new Set<() => void>()
    const observer = new Observer(records => {
      if (records.some(mayChangeLabels)) for (const update of refresh) update()
    })
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['for', 'id'] })
    observation = { observer, refresh }
    observations.set(root, observation)
  }

  const update = () => {
    if (usesNativeLabel()) onChange()
  }
  const { observer, refresh } = observation
  refresh.add(update)
  return () => {
    refresh.delete(update)
    if (refresh.size) return
    observer.disconnect()
    observations.delete(root)
  }
}
