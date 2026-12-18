// The learner's own scratch notes for each speaking task, kept in the
// browser's localStorage so they survive "Try again" and coming back later.
// Storage can be blocked (private mode, quota), so every access is guarded and
// the notes simply stop persisting rather than breaking the page.

export const STORAGE_KEY = "yki-helper:task-notes";

function readAll(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function getTaskNotes(taskId: string): string {
  return readAll()[taskId] ?? "";
}

export function setTaskNotes(taskId: string, text: string) {
  if (typeof window === "undefined") return;
  try {
    const all = readAll();
    if (text.trim()) all[taskId] = text;
    else delete all[taskId];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Best-effort: notes still work for this session, they just won't persist.
  }
}
