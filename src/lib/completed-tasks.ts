// Which speaking topics the learner has marked as done, kept in the browser's
// localStorage and exposed as a reactive external store (same pattern as
// chats.ts) so components can subscribe with useSyncExternalStore.

export interface CompletedTasksState {
  /** False until localStorage has been read on the client (SSR/hydration). */
  loaded: boolean;
  /** Task id → epoch milliseconds when it was marked done. */
  done: Record<string, number>;
}

const STORAGE_KEY = "yki-helper:completed-tasks";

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
}
