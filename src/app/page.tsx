"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import TabNav from "@/components/TabNav";
import {
  createChat,
  deleteChat,
  getChatsState,
  getServerChatsState,
  subscribeChats,
} from "@/lib/chats";

export default function Home() {
  const router = useRouter();
  const { loaded, chats } = useSyncExternalStore(
    subscribeChats,
    getChatsState,
    getServerChatsState,
  );

  function handleNewChat() {
    const chat = createChat();
    router.push(`/chat/${chat.id}`);
  }

  function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    deleteChat(id);
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto w-full max-w-[720px] px-6 pt-12 pb-6">
        <h1 className="text-[32px] font-semibold leading-[38px] tracking-[-0.01em] text-ink-900">
          YKI Helper
        </h1>
        <p className="mt-1 text-ink-500">
          Harjoittele suomen puhumista keskustelemalla.
        </p>
        <div className="mt-5">
          <TabNav />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pb-32">
        {!loaded ? null : chats.length === 0 ? (
          <div className="mt-20 flex flex-col items-center gap-2 text-center text-ink-500">
            <p className="text-lg text-ink-700">Ei vielä keskusteluja.</p>
            <p className="text-sm">Aloita uusi painamalla + -painiketta.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {chats.map((chat) => (
              <li key={chat.id}>
                <Link
                  href={`/chat/${chat.id}`}
                  className="group flex items-center justify-between rounded-lg border border-line bg-surface px-5 py-4 transition-colors duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink-900">
                      {chat.title}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-ink-500">
                      {chat.messages.length}{" "}
                      {chat.messages.length === 1 ? "viesti" : "viestiä"} ·{" "}
                      {new Date(chat.updatedAt).toLocaleDateString("fi-FI")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(e, chat.id)}
                    aria-label="Poista keskustelu"
                    className="ml-3 shrink-0 rounded-sm px-2 py-1 text-sm font-medium text-ink-300 opacity-0 transition-opacity hover:text-danger group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                  >
                    Poista
                  </button>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      {/* Floating "new chat" button, bottom-right (primary accent). */}
      <button
        type="button"
        onClick={handleNewChat}
        aria-label="Aloita uusi keskustelu"
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform duration-[120ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}
