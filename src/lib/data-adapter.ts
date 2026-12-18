/**
 * Persistence for the spa store.
 *
 * The store keeps its state in memory and hands every change to an adapter. The demo uses the
 * browser adapter below. Client builds can swap in an adapter that talks to Airtable or a
 * hosted database. Those back ends are asynchronous, so adding them also means making the
 * store's actions asynchronous: that work is planned for the client-template phase.
 */
export interface DataAdapter<S> {
  /** Previously saved state, or null when nothing usable is stored. */
  load(): Partial<S> | null;
  /** Save the full state. Must never throw. */
  save(state: S): void;
}

export function createBrowserAdapter<S>(storageKey: string): DataAdapter<S> {
  return {
    load() {
      if (typeof window === "undefined") return null;
      try {
        const raw = window.localStorage.getItem(storageKey);
        return raw ? (JSON.parse(raw) as Partial<S>) : null;
      } catch {
        return null;
      }
    },
    save(state) {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        /* storage full or blocked: the demo keeps working in memory */
      }
    },
  };
}
