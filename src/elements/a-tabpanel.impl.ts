/** Associate a panel with its tab strip and reflect selection and its label off-DOM. */
import { HTMLElementBase } from "../anta_helpers";

// ─────────────────────────────────────────────────────────────────────────────
// <a-tabpanel> — the body paired to a tab. A SELF-MANAGING element (no shadow; its
// children stay light DOM, like <a-tab> / <a-menu-item>). It finds its <a-tabs>,
// reads the active value, and shows/hides ITSELF entirely off-DOM:
//   • `:state(active)` (ElementInternals) drives visibility — a-tabpanel.css hides
//     an inactive panel (`display:none`, or `visibility:hidden` under
//     `hide-mode="visibility"`).
//   • `internals.ariaLabelledByElements` points the panel at its tab — off-DOM ARIA
//     element-reflection, the same latitude <a-tabs> uses for
//     `ariaActiveDescendantElement`.
//
// It never writes a light-DOM attribute (on itself or anything else): a web
// component mutating light DOM would desync the worker-thread reactive model that
// owns the light tree. The `Tabs` wrapper only renders it — `role` / `value` /
// `hide-mode` are static, JSX-set — and never toggles it.
//
// Coordination is by DOM scope: the panel and its <a-tabs> are flat siblings under
// one parent (`this.parentElement`) — `Tabs` renders them with no wrapper element.
// The nearest preceding strip owns the panel; an inert end marker closes each
// nested Tabs group so its strip cannot claim a later outer panel. The panel
// matches by `value` and re-syncs on the tablist's `change`. In a split layout,
// `tabs-id` points to a strip elsewhere in the same document or shadow root.
// The active panel resolves on upgrade.
// ─────────────────────────────────────────────────────────────────────────────
type TabsRoot = Document | ShadowRoot;
type TabStrip = Element & { value?: string | null };
type TabsListener = (tabs: TabStrip | null) => void;
type TabsSubscriptions = Map<string, { tabs: TabStrip | null; listeners: Set<TabsListener> }>;
const tabsObservers = new WeakMap<TabsRoot, {
  observer: MutationObserver;
  byId: TabsSubscriptions;
  stopWaiting?: () => void;
}>();
const pendingTabsUpgrades = new WeakMap<CustomElementRegistry, Set<() => void>>();

function tabsWithId(root: TabsRoot, id: string): TabStrip | null {
  const target = root.getElementById(id);
  return target?.localName === "a-tabs" ? target : null;
}

function watchTabsUpgrade(registry: CustomElementRegistry, refresh: () => void) {
  if (registry.get("a-tabs")) return;
  let subscribed = pendingTabsUpgrades.get(registry);
  if (!subscribed) {
    const callbacks = new Set<() => void>();
    pendingTabsUpgrades.set(registry, callbacks);
    void registry.whenDefined("a-tabs").then(() => {
      pendingTabsUpgrades.delete(registry);
      for (const callback of callbacks) callback();
    });
    subscribed = callbacks;
  }
  subscribed.add(refresh);
  return () => { subscribed.delete(refresh); };
}

function watchTabsId(root: TabsRoot, id: string, listen: TabsListener, view: Window & typeof globalThis) {
  let entry = tabsObservers.get(root);
  if (!entry) {
    const byId: TabsSubscriptions = new Map();
    const refresh = (changedStrips?: Set<Element>) => {
      for (const [id, subscription] of byId) {
        const tabs = tabsWithId(root, id);
        if (changedStrips && tabs === subscription.tabs && !(tabs && changedStrips.has(tabs))) continue;
        subscription.tabs = tabs;
        for (const listener of subscription.listeners) listener(tabs);
      }
    };
    const observer = new view.MutationObserver((records) => {
      const changedStrips = new Set<Element>();
      for (const record of records) {
        const element = record.target as Element;
        if (record.type === "childList" || (record.attributeName === "value" && element.localName === "a-tab")) {
          const strip = element.closest?.("a-tabs");
          if (strip) changedStrips.add(strip);
        }
      }
      refresh(changedStrips);
    });
    observer.observe(root, { attributes: true, attributeFilter: ["id", "value"], childList: true, subtree: true });
    entry = { observer, byId, stopWaiting: watchTabsUpgrade(view.customElements, refresh) };
    tabsObservers.set(root, entry);
  }

  const { observer, byId, stopWaiting } = entry;
  let subscription = byId.get(id);
  const currentTabs = tabsWithId(root, id);
  if (!subscription) {
    subscription = { tabs: currentTabs, listeners: new Set() };
    byId.set(id, subscription);
  }
  const { listeners } = subscription;
  listeners.add(listen);
  listen(currentTabs);

  return () => {
    listeners.delete(listen);
    if (listeners.size) return;
    byId.delete(id);
    if (byId.size) return;
    stopWaiting?.();
    observer.disconnect();
    tabsObservers.delete(root);
  };
}

/** @see [Component documentation](../../docs/components/tabs.md) */
export class ATabPanelElement extends HTMLElementBase {
  static observedAttributes = ["value", "tabs-id"];

  private internals?: ElementInternals;
  private tabs: TabStrip | null = null;
  private stopWatchingTabs?: () => void;
  private cancelInitialSync?: () => void;
  private connected = false;
  private onTabsChange = () => this.sync();

  constructor() {
    super();
    // `attachInternals` carries the off-DOM `:state(active)` + ARIA reflection.
    // Guarded for non-standard runtimes (worker DOM / partial polyfill).
    try {
      this.internals = this.attachInternals?.();
    } catch {}
  }

  connectedCallback() {
    this.connected = true;
    this.bindTabs();
    // The strip can upgrade after the panel. Check its selection again next frame.
    const view = this.view;
    const frame = view.requestAnimationFrame(() => {
      this.cancelInitialSync = undefined;
      if (!this.tabs && !this.hasAttribute("tabs-id")) this.bindTabs();
      else this.sync();
    });
    this.cancelInitialSync = () => view.cancelAnimationFrame(frame);
  }

  disconnectedCallback() {
    this.connected = false;
    this.cancelInitialSync?.();
    this.cancelInitialSync = undefined;
    this.stopWatchingTabs?.();
    this.stopWatchingTabs = undefined;
    this.setTabs(null);
  }

  attributeChangedCallback(name: string) {
    if (!this.connected) return;
    if (name === "tabs-id") this.bindTabs();
    else this.sync();
  }

  private bindTabs() {
    this.stopWatchingTabs?.();
    this.stopWatchingTabs = undefined;
    const id = this.getAttribute("tabs-id");
    if (id === null) {
      this.setTabs(this.siblingTabs());
      return;
    }

    const root = this.getRootNode() as TabsRoot;
    this.stopWatchingTabs = id && "getElementById" in root
      ? watchTabsId(root, id, this.setTabs, this.view)
      : undefined;
    if (!this.stopWatchingTabs) this.setTabs(null);
  }

  private siblingTabs(): TabStrip | null {
    let sibling = this.previousElementSibling;
    let nested = 0;
    while (sibling) {
      if (sibling.localName === "template" && sibling.hasAttribute("data-anta-tabs-end")) nested++;
      else if (sibling.localName === "a-tabs") {
        if (nested === 0) break;
        nested--;
      }
      sibling = sibling.previousElementSibling;
    }
    return sibling;
  }

  private setTabs = (tabs: TabStrip | null) => {
    if (tabs !== this.tabs) {
      this.tabs?.removeEventListener("change", this.onTabsChange);
      this.tabs = tabs;
      this.tabs?.addEventListener("change", this.onTabsChange);
    }
    this.sync();
  };

  private sync() {
    const value = this.getAttribute("value");
    const tabs = this.tabs;
    const active = value !== null && tabs?.value === value;
    try {
      if (active) this.internals?.states?.add("active");
      else this.internals?.states?.delete("active");
    } catch {}
    // Off-DOM aria-labelledby → the tab of the same value (feature-guarded;
    // element-reference ARIA reflection is Baseline-2025).
    if (this.internals && "ariaLabelledByElements" in this.internals) {
      const tab = tabs && value !== null
        ? Array.from(tabs.querySelectorAll("a-tab")).find(candidate =>
          candidate.getAttribute("value") === value && candidate.closest("a-tabs") === tabs)
        : null;
      (this.internals as unknown as { ariaLabelledByElements: Element[] | null }).ariaLabelledByElements =
        tab ? [tab] : [];
    }
  }
}

/** @see [Component documentation](../../docs/components/tabs.md) */
export function register_a_tabpanel() {
  if (typeof customElements === "undefined") return;
  if (!customElements.get("a-tabpanel"))
    customElements.define("a-tabpanel", ATabPanelElement);
}
