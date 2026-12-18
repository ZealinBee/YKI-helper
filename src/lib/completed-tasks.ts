// Which speaking topics the learner has marked as done, kept in the browser's
// localStorage and exposed as a reactive external store (same pattern as
// chats.ts) so components can subscribe with useSyncExternalStore.

export interface CompletedTasksState {
  /** False until localStorage has been read on the client (SSR/hydration). */
  loaded: boolean;
  /** Task id → epoch milliseconds when it was marked done. */
  done: Record<string, number>;
}

export const STORAGE_KEY = "yki-helper:completed-tasks";

// Stable references: the same object is returned every render until the data
// actually changes, which is what useSyncExternalStore requires.
const INITIAL: CompletedTasksState = { loaded: false, done: {} };
let state: CompletedTasksState = INITIAL;

const listeners = new Set<() => void>();

function isBrowser() {
  return typeof window !== "undefined";
}

function readFromStorage(): Record<string, number> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function refresh() {
  state = { loaded: true, done: readFromStorage() };
}

function emit() {
  listeners.forEach((listener) => listener());
}

function writeAll(done: Record<string, number>) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
  refresh();
  emit();
}

// --- External store API (for useSyncExternalStore) ---

export function subscribeCompletedTasks(listener: () => void): () => void {
  listeners.add(listener);
  if (!state.loaded) refresh(); // First subscriber loads from localStorage.

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      refresh();
      emit();
    }
  };
  if (isBrowser()) window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    if (isBrowser()) window.removeEventListener("storage", onStorage);
  };
}

export function getCompletedTasksState(): CompletedTasksState {
  return state;
}

export function getServerCompletedTasksState(): CompletedTasksState {
  return INITIAL;
}

// --- Mutations ---

export function setTaskDone(taskId: string, isDone: boolean) {
  const { [taskId]: _previous, ...rest } = readFromStorage();
  void _previous;
  writeAll(isDone ? { ...rest, [taskId]: Date.now() } : rest);
  // Mirror to the account when signed in. Best-effort: localStorage stays the
  // source the UI reads, and the next sign-in merge catches anything missed.
  if (accountSynced) {
    void fetch("/api/completed-tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, done: isDone }),
    }).catch(() => {});
  }
}

// --- Account sync ---

// True once this page has merged with the signed-in account, so later toggles
// are mirrored to the server.
let accountSynced = false;
let syncing: Promise<void> | null = null;

/**
 * Merge this browser's marks into the signed-in account and pull back the
 * account's marks, so nothing marked before signing in is lost and marks made
 * on other devices show up here. The merge only ever adds marks. localStorage
 * keeps the combined set, so signing out later doesn't lose anything either.
 */
export function syncCompletedTasksWithAccount(): Promise<void> {
  if (!isBrowser() || accountSynced) return Promise.resolve();
  syncing ??= (async () => {
    try {
      const res = await fetch("/api/completed-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: readFromStorage() }),
      });
      if (!res.ok) return;
      const { done: remote } = (await res.json()) as { done: Record<string, number> };
      // Re-read local in case a mark changed while the request was in flight.
      const local = readFromStorage();
      const merged = { ...remote, ...local };
      try {
        writeAll(merged);
      } catch {
        // Storage blocked: the marks are still safe on the account.
      }
      accountSynced = true;
    } catch {
      // Offline or server error: try again on the next page load.
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}
