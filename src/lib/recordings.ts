// Local, on-device storage for completed speaking sessions. Each saved session
// bundles the learner's own audio together with the transcript and the full AI
// feedback, so they can replay a recording later and review every correction.
//
// We use IndexedDB rather than localStorage because the payload is a binary
// audio Blob: localStorage only holds strings and caps out around 5 MB, while
// IndexedDB stores Blobs natively (kept on disk, materialised lazily) and scales
// to many minutes of audio. Everything lives in the browser — nothing is sent to
// a server — so "localhost" recordings stay on the learner's machine.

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
}

const DB_NAME = "yki-helper";
const DB_VERSION = 1;
const STORE = "recordings";

// A recording as shown in the history list — everything except the audio Blob,
// so the list can render without materialising every recording's bytes.
export type RecordingSummary = Omit<SavedRecording, "audio">;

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

export function deleteRecording(id: string): Promise<void> {
  return withStore("readwrite", (store) => store.delete(id)).then(
    () => undefined,
  );
}

// All saved sessions, newest first, without their audio Blobs (see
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
