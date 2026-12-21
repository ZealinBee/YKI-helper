// Local, on-device storage for completed speaking sessions. Each saved session
// bundles the learner's own audio together with the transcript and the full AI
// feedback, so they can replay a recording later and review every correction.
//
// We use IndexedDB rather than localStorage because the payload is a binary
// audio Blob: localStorage only holds strings and caps out around 5 MB, while
// IndexedDB stores Blobs natively (kept on disk, materialised lazily) and scales
// to many minutes of audio.
//
// Signed-out sessions live only in this browser. For a signed-in learner the
// account (/api/practice-sessions) holds every session's task, transcript and
// feedback, so the history list follows them across devices. The audio is
// never uploaded: it stays in the IndexedDB of the browser it was recorded in,
// so a session opened on another device shows its feedback without playback.
// Sessions made before signing in are uploaded (minus audio) on sign-in.

import type { Feedback, TaskCategory } from "./speaking-tasks";

export interface SavedRecording {
  /** Stable unique id (crypto.randomUUID). */
  id: string;
  taskId: string;
  taskTitle: string;
  taskCategory: TaskCategory;
  taskPrompt: string;
  /** What the learner actually said, as transcribed. */
  transcript: string;
  /** The full evaluation shown in the result view. */
  feedback: Feedback;
  /** The raw recording. */
  audio: Blob;
  /** MIME type the recorder produced, needed to play the Blob back. */
  mimeType: string;
  /** How long the learner spoke, in seconds. */
  durationSeconds: number;
  /** Epoch milliseconds when the session was saved. */
  createdAt: number;
  /** The learner chose to leave this session out of their statistics. */
  excludeFromStats?: boolean;
  /**
   * Local copies only: the user id of the account this session is saved to.
   * Unset means it exists only in this browser and still needs uploading
   * when someone signs in.
   */
  syncedTo?: string;
}

const DB_NAME = "yki-helper";
const DB_VERSION = 1;
const STORE = "recordings";

// A recording as shown in the history list — everything except the audio Blob,
// so the list can render without materialising every recording's bytes.
export type RecordingSummary = Omit<SavedRecording, "audio">;

/** A session in the history list: local, from the account, or both. */
export type SessionSummary = Omit<RecordingSummary, "mimeType">;

/** An opened session. `audio` is present only on the device that recorded it. */
export type SessionDetail = SessionSummary & { audio?: Blob; mimeType?: string };

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available."));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        // Lets us page through sessions newest-first without loading them all.
        store.createIndex("createdAt", "createdAt");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

// Promisify a single-object-store transaction so callers can await it.
async function withStore<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = fn(tx.objectStore(STORE));
    tx.onerror = () => reject(tx.error ?? request.error);
    tx.oncomplete = () => resolve(request.result);
  });
}

export function saveRecording(recording: SavedRecording): Promise<void> {
  return withStore("readwrite", (store) => store.put(recording)).then(
    () => undefined,
  );
}

export function getRecording(id: string): Promise<SavedRecording | undefined> {
  return withStore<SavedRecording | undefined>("readonly", (store) =>
    store.get(id),
  );
}

/**
 * Read, change and write back one session in a single transaction, so two
 * updates racing each other (an upload marking it synced, the learner
 * toggling a setting) can't overwrite one another. `change` returns null to
 * leave the record as it is. Resolves with the stored record, or undefined
 * if there is none.
 */
async function updateRecording(
  id: string,
  change: (record: SavedRecording) => SavedRecording | null,
): Promise<SavedRecording | undefined> {
  const db = await openDb();
  return new Promise<SavedRecording | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    let result: SavedRecording | undefined;
    const request = store.get(id);
    request.onsuccess = () => {
      const current = request.result as SavedRecording | undefined;
      if (!current) return;
      const next = change(current);
      result = next ?? current;
      if (next) store.put(next);
    };
    tx.onerror = () => reject(tx.error ?? request.error);
    tx.oncomplete = () => resolve(result);
  });
}

export function deleteRecording(id: string): Promise<void> {
  return withStore("readwrite", (store) => store.delete(id)).then(
    () => undefined,
  );
}

// All sessions stored in this browser, newest first, without their audio Blobs (see
// RecordingSummary). We walk the createdAt index in descending order via a
// cursor so only lightweight metadata is read for the list.
export async function listRecordingSummaries(): Promise<RecordingSummary[]> {
  const db = await openDb();
  return new Promise<RecordingSummary[]>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const index = tx.objectStore(STORE).index("createdAt");
    const summaries: RecordingSummary[] = [];
    const cursorRequest = index.openCursor(null, "prev");
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result;
      if (!cursor) return;
      // Strip the audio Blob; keep everything else for the card.
      const { audio: _audio, ...summary } = cursor.value as SavedRecording;
      void _audio;
      summaries.push(summary);
      cursor.continue();
    };
    tx.onerror = () => reject(tx.error);
    tx.oncomplete = () => resolve(summaries);
  });
}

// --- Account sync ---

const API = "/api/practice-sessions";

async function apiError(res: Response): Promise<Error> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  return new Error(body?.error || `Request failed (${res.status}).`);
}

function visibleTo(userId: string | null) {
  // Signed out: only sessions never tied to an account, so signing out on a
  // shared computer hides your history. Signed in: yours plus not-yet-uploaded
  // ones (which are about to be uploaded to you).
  return (r: SessionSummary) => !r.syncedTo || r.syncedTo === userId;
}

function newestFirst(a: SessionSummary, b: SessionSummary) {
  return b.createdAt - a.createdAt;
}

// Save a session's text to the account. The audio deliberately stays local.
async function uploadRecording(recording: SavedRecording): Promise<void> {
  const {
    id,
    taskId,
    taskTitle,
    taskCategory,
    taskPrompt,
    transcript,
    feedback,
    durationSeconds,
    createdAt,
    excludeFromStats,
  } = recording;
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id,
      taskId,
      taskTitle,
      taskCategory,
      taskPrompt,
      transcript,
      feedback,
      durationSeconds,
      createdAt,
      excludeFromStats: excludeFromStats === true,
    }),
  });
  if (!res.ok) throw await apiError(res);
}

/** Mark a local session as saved to the account; resolves with the stored record. */
function markSynced(id: string, userId: string): Promise<SavedRecording | undefined> {
  return updateRecording(id, (record) => (record.syncedTo ? null : { ...record, syncedTo: userId }));
}

async function patchExcludedFromStats(id: string, excluded: boolean): Promise<void> {
  const res = await fetch(`${API}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ excludeFromStats: excluded }),
  });
  if (!res.ok) throw await apiError(res);
}

/** Upload one unsynced local session to the account; true on success. */
async function uploadLocal(id: string, userId: string): Promise<boolean> {
  try {
    const record = await getRecording(id);
    if (!record) return false;
    await uploadRecording(record);
    const stored = await markSynced(id, userId);
    // The learner changed whether it counts while the upload ran. That change
    // went only to this browser (the session wasn't on the account yet), so
    // the upload may have carried the old choice.
    if (stored && Boolean(stored.excludeFromStats) !== Boolean(record.excludeFromStats)) {
      await patchExcludedFromStats(id, Boolean(stored.excludeFromStats));
    }
    return true;
  } catch (err) {
    console.error("Uploading a saved session failed", err);
    return false;
  }
}

/**
 * Save a finished session in this browser and, when signed in, to the account.
 * A failed upload is retried on the next sync from the local copy. Throws only
 * if the session couldn't be saved anywhere.
 */
export async function saveSession(
  recording: SavedRecording,
  userId: string | null,
): Promise<void> {
  try {
    await saveRecording(recording);
  } catch (localErr) {
    // Browser storage blocked: the account is the only place left to keep it.
    if (!userId) throw localErr;
    await uploadRecording(recording);
    return;
  }
  if (userId) await uploadLocal(recording.id, userId);
}

const pendingUploads = new Map<string, Promise<void>>();

/**
 * Upload every session saved in this browser before signing in, so nothing is
 * lost and it shows up on the learner's other devices. Runs once per page load
 * per account.
 */
export function uploadPendingSessions(userId: string): Promise<void> {
  let pending = pendingUploads.get(userId);
  if (!pending) {
    pending = (async () => {
      try {
        const local = await listRecordingSummaries();
        for (const r of local) if (!r.syncedTo) await uploadLocal(r.id, userId);
      } catch {
        // IndexedDB unavailable: nothing local to upload.
      }
    })();
    pendingUploads.set(userId, pending);
  }
  return pending;
}

/**
 * The learner's saved sessions, newest first. Signed in, this merges the
 * account's sessions with this browser's: local-only sessions are uploaded,
 * and local copies of sessions deleted on another device are removed. If the
 * server can't be reached, the local copies are shown.
 */
export async function listSessions(userId: string | null): Promise<SessionSummary[]> {
  let local: RecordingSummary[] = [];
  let localError: unknown = null;
  try {
    local = await listRecordingSummaries();
  } catch (err) {
    localError = err;
  }
  if (!userId) {
    if (localError) throw localError;
    return local.filter(visibleTo(null));
  }

  let remote: SessionSummary[];
  try {
    const res = await fetch(API, { cache: "no-store" });
    if (!res.ok) throw await apiError(res);
    remote = ((await res.json()) as { sessions: SessionSummary[] }).sessions.map((s) => ({
      ...s,
      syncedTo: userId,
    }));
  } catch (err) {
    if (localError) throw err;
    return local.filter(visibleTo(userId));
  }

  const remoteById = new Map(remote.map((s) => [s.id, s]));
  const merged: SessionSummary[] = [...remote];
  for (const r of local) {
    const server = remoteById.get(r.id);
    if (server) {
      if (r.syncedTo === userId) {
        // The account copy is the source of truth; it may have been changed
        // on another device.
        const excluded = Boolean(server.excludeFromStats);
        if (Boolean(r.excludeFromStats) !== excluded) {
          await updateRecording(r.id, (rec) => ({ ...rec, excludeFromStats: excluded })).catch(() => {});
        }
      } else if (!r.syncedTo) {
        // Saved to the account by an upload whose response never arrived.
        // Upload again: the server applies this browser's settings to the
        // saved copy, and the local copy is marked synced.
        if (await uploadLocal(r.id, userId)) {
          server.excludeFromStats = Boolean(r.excludeFromStats);
        }
      }
      continue;
    }
    if (r.syncedTo === userId) {
      // Deleted on another device.
      await deleteRecording(r.id).catch(() => {});
    } else if (!r.syncedTo) {
      const uploaded = await uploadLocal(r.id, userId);
      merged.push(uploaded ? { ...r, syncedTo: userId } : r);
    }
  }
  return merged.sort(newestFirst);
}

/**
 * An opened session. With the local copy (this is the device that recorded
 * it) it includes the audio; a session from the account recorded on another
 * device comes without it.
 */
export async function loadSession(
  summary: SessionSummary,
  userId: string | null,
): Promise<SessionDetail | undefined> {
  const local = await getRecording(summary.id).catch(() => undefined);
  if (local && visibleTo(userId)(local)) {
    // For a session on the account, the account's copy decides whether it
    // counts in the statistics (it may have been changed on another device).
    return userId && summary.syncedTo === userId && local.syncedTo === userId
      ? { ...local, excludeFromStats: summary.excludeFromStats }
      : local;
  }
  if (!userId || summary.syncedTo !== userId) return undefined;
  return summary;
}

/** Sessions the learner hasn't left out of their statistics. */
export function countedInStats<T extends { excludeFromStats?: boolean }>(sessions: T[]): T[] {
  return sessions.filter((s) => !s.excludeFromStats);
}

/**
 * Leave a session out of the learner's statistics, or put it back. Updates
 * the account copy when the session is saved there, and this browser's copy
 * (a local-only session carries the choice along when it's uploaded).
 */
export async function setExcludedFromStats(
  id: string,
  userId: string | null,
  excluded: boolean,
): Promise<void> {
  const local = await getRecording(id).catch(() => undefined);
  const onAccount = Boolean(userId) && (!local || local.syncedTo === userId);
  if (onAccount) await patchExcludedFromStats(id, excluded);
  if (local) {
    let stored: SavedRecording | undefined;
    try {
      stored = await updateRecording(id, (record) => ({ ...record, excludeFromStats: excluded }));
    } catch (err) {
      // The account copy is what counts once it's there.
      if (!onAccount) throw err;
    }
    // An upload finished in the meantime and may have carried the old choice.
    if (!onAccount && userId && stored?.syncedTo === userId) {
      await patchExcludedFromStats(id, excluded);
    }
  } else if (!onAccount) {
    throw new Error("Session not found.");
  }
}

/** Delete a session from the account (when it's saved there) and this browser. */
export async function deleteSession(
  summary: SessionSummary,
  userId: string | null,
): Promise<void> {
  if (userId && summary.syncedTo === userId) {
    const res = await fetch(`${API}/${encodeURIComponent(summary.id)}`, { method: "DELETE" });
    if (!res.ok) throw await apiError(res);
  }
  await deleteRecording(summary.id).catch(() => {});
}
