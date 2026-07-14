// Client-side chat storage backed by the browser's localStorage ("stored on the
// localhost"), exposed as a reactive external store so components can subscribe
// with useSyncExternalStore. All mutating functions are browser-only.

export type Role = "user" | "assistant";

export interface Message {
  id: string;
  role: Role;
  text: string;
}

export interface Chat {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

export interface ChatsState {
  /** False until localStorage has been read on the client (SSR/hydration). */
  loaded: boolean;
  chats: Chat[];
}

const STORAGE_KEY = "yki-helper:chats";

// Stable references: the same object is returned every render until the data
// actually changes, which is what useSyncExternalStore requires.
const INITIAL: ChatsState = { loaded: false, chats: [] };
let state: ChatsState = INITIAL;

const listeners = new Set<() => void>();

function isBrowser() {
  return typeof window !== "undefined";
}

function randomId() {
  if (isBrowser() && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readFromStorage(): Chat[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const chats = JSON.parse(raw) as Chat[];
    return chats.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function refresh() {
  state = { loaded: true, chats: readFromStorage() };
}

function emit() {
  listeners.forEach((listener) => listener());
}

function writeAll(chats: Chat[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  refresh();
  emit();
}

// --- External store API (for useSyncExternalStore) ---

export function subscribeChats(listener: () => void): () => void {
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

export function getChatsState(): ChatsState {
  return state;
}

export function getServerChatsState(): ChatsState {
  return INITIAL;
}

// --- Mutations ---

export function createChat(): Chat {
  const now = Date.now();
  const chat: Chat = {
    id: randomId(),
    title: "Uusi keskustelu",
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  writeAll([chat, ...readFromStorage()]);
  return chat;
}

function saveChat(chat: Chat) {
  const others = readFromStorage().filter((c) => c.id !== chat.id);
  writeAll([{ ...chat, updatedAt: Date.now() }, ...others]);
}

export function deleteChat(id: string) {
  writeAll(readFromStorage().filter((c) => c.id !== id));
}

export function appendMessage(chat: Chat, role: Role, text: string): Chat {
  const message: Message = { id: randomId(), role, text };
  const isFirstUserMessage =
    role === "user" && !chat.messages.some((m) => m.role === "user");
  const next: Chat = {
    ...chat,
    title: isFirstUserMessage ? deriveTitle(text) : chat.title,
    messages: [...chat.messages, message],
  };
  saveChat(next);
  return next;
}

function deriveTitle(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return "Uusi keskustelu";
  return trimmed.length > 40 ? `${trimmed.slice(0, 40)}…` : trimmed;
}
