"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  appendMessage,
  Chat,
  getChatsState,
  getServerChatsState,
  subscribeChats,
} from "@/lib/chats";

type Mode = "manual" | "continuous";
type ManualStatus = "idle" | "recording" | "processing";
type ConvoPhase = "idle" | "listening" | "processing" | "speaking";

// Voice-activity-detection tuning for continuous mode. Times are in seconds to
// match the AudioContext clock.
const SPEAK_THRESHOLD = 0.045; // RMS above this counts as speech.
const SILENCE_SEC = 1.2; // Silence after speech that ends a turn.
const MAX_TURN_SEC = 15; // Hard cap on a single listening turn.

export default function ChatSession() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const { loaded, chats } = useSyncExternalStore(
    subscribeChats,
    getChatsState,
    getServerChatsState,
  );
  const chat = chats.find((c) => c.id === params.id);

  const [mode, setMode] = useState<Mode>("manual");

  // Manual mode state.
  const [status, setStatus] = useState<ManualStatus>("idle");
  const [statusLabel, setStatusLabel] = useState("");

  // Continuous mode state.
  const [convoActive, setConvoActive] = useState(false);
  const [convoPhase, setConvoPhase] = useState<ConvoPhase>("idle");

  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Continuous-mode long-lived resources.
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const vadTimerRef = useRef<number | null>(null);
  const convoActiveRef = useRef(false);

  // Tears down all continuous-mode browser resources. Declared before the
  // effects that reference it. Touches refs/DOM only — safe to call on unmount.
  function teardownContinuous() {
    convoActiveRef.current = false;
    if (vadTimerRef.current !== null) {
      clearTimeout(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.onstop = null; // Don't process the aborted turn.
      recorder.stop();
    }
    audioRef.current?.pause();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    analyserRef.current = null;
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat?.messages.length, status]);

  // Tear down continuous resources when leaving the page.
  useEffect(() => {
    return () => {
      teardownContinuous();
    };
  }, []);

  // --- Shared network steps ---

  async function transcribe(blob: Blob): Promise<string> {
    const form = new FormData();
    form.append("audio", blob, "recording.webm");
    const res = await fetch("/api/transcribe", { method: "POST", body: form });
    if (!res.ok) throw new Error((await res.json()).error);
    return ((await res.json()) as { text: string }).text;
  }

  async function respond(current: Chat): Promise<string> {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: current.messages.map((m) => ({ role: m.role, text: m.text })),
      }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    return ((await res.json()) as { text: string }).text;
  }

  async function speakAndWait(text: string): Promise<void> {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    const url = URL.createObjectURL(await res.blob());
    const audio = new Audio(url);
    audioRef.current = audio;
    await new Promise<void>((resolve) => {
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
      void audio.play().catch(() => resolve());
    });
    URL.revokeObjectURL(url);
  }

  // --- Manual mode ---

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        void handleManualTurn(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setStatus("recording");
    } catch {
      setError("Mikrofonin käyttö epäonnistui. Salli mikrofoni ja yritä uudelleen.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setStatus("processing");
  }

  async function handleManualTurn(blob: Blob) {
    const current = getChatsState().chats.find((c) => c.id === params.id);
    if (!current) {
      setStatus("idle");
      return;
    }
    try {
      setStatusLabel("Puretaan puhetta…");
      const userText = await transcribe(blob);
      if (!userText.trim()) {
        setError("En kuullut mitään. Yritä uudelleen.");
        return;
      }

      let updated = appendMessage(current, "user", userText);

      setStatusLabel("Mietitään vastausta…");
      const replyText = await respond(updated);
      updated = appendMessage(updated, "assistant", replyText);

      setStatusLabel("Puhutaan…");
      await speakAndWait(replyText);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Jokin meni pieleen.");
    } finally {
      setStatus("idle");
      setStatusLabel("");
    }
  }

  // --- Continuous mode ---

  async function startContinuous() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const Ctor: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctor();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;

      convoActiveRef.current = true;
      setConvoActive(true);
      listenCycle();
    } catch {
      setError("Mikrofonin käyttö epäonnistui. Salli mikrofoni ja yritä uudelleen.");
    }
  }

  function listenCycle() {
    if (!convoActiveRef.current || !streamRef.current) return;
    setConvoPhase("listening");

    const recorder = new MediaRecorder(streamRef.current);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType || "audio/webm",
      });
      void handleContinuousTurn(blob);
    };
    mediaRecorderRef.current = recorder;
    recorder.start();
    runVad(recorder);
  }

  function runVad(recorder: MediaRecorder) {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const clock = analyser.context; // Monotonic audio clock (seconds).
    const data = new Uint8Array(analyser.fftSize);
    const startedAt = clock.currentTime;
    let hasSpoken = false;
    let silenceStart: number | null = null;

    const tick = () => {
      if (!convoActiveRef.current || recorder.state !== "recording") return;

      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const n = (data[i] - 128) / 128;
        sum += n * n;
      }
      const rms = Math.sqrt(sum / data.length);
      const now = clock.currentTime;

      if (rms > SPEAK_THRESHOLD) {
        hasSpoken = true;
        silenceStart = null;
      } else if (hasSpoken) {
        if (silenceStart === null) silenceStart = now;
        else if (now - silenceStart > SILENCE_SEC) {
          recorder.stop();
          return;
        }
      }

      if (now - startedAt > MAX_TURN_SEC) {
        recorder.stop();
        return;
      }
      vadTimerRef.current = window.setTimeout(tick, 100);
    };
    tick();
  }

  async function handleContinuousTurn(blob: Blob) {
    if (!convoActiveRef.current) return;
    const current = getChatsState().chats.find((c) => c.id === params.id);
    if (!current) {
      stopContinuous();
      return;
    }
    try {
      setConvoPhase("processing");
      const userText = await transcribe(blob);
      if (!userText.trim()) {
        // Nothing heard — just keep listening.
        if (convoActiveRef.current) listenCycle();
        return;
      }

      let updated = appendMessage(current, "user", userText);
      const replyText = await respond(updated);
      updated = appendMessage(updated, "assistant", replyText);

      if (!convoActiveRef.current) return;
      setConvoPhase("speaking");
      await speakAndWait(replyText);

      if (convoActiveRef.current) listenCycle();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Jokin meni pieleen.");
      stopContinuous();
    }
  }

  function stopContinuous() {
    teardownContinuous();
    setConvoActive(false);
    setConvoPhase("idle");
  }

  // --- Mode toggle ---

  const busy = convoActive || status !== "idle";

  function switchMode(next: Mode) {
    if (next === mode) return;
    stopContinuous();
    setError(null);
    setStatusLabel("");
    setStatus("idle");
    setMode(next);
  }

  // --- Render ---

  if (!loaded) return null;

  if (!chat) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <p className="text-ink-500">Keskustelua ei löytynyt.</p>
        <Link
          href="/"
          className="text-sm font-medium text-accent-ink underline underline-offset-2"
        >
          Takaisin
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-3 bg-bg px-4 py-3">
        <button
          type="button"
          onClick={() => router.push("/")}
          aria-label="Takaisin"
          className="flex h-9 w-9 items-center justify-center rounded-sm text-ink-700 transition-colors hover:bg-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="min-w-0 flex-1 truncate font-semibold text-ink-900">
          {chat.title}
        </h1>

        {/* Mode toggle (segmented control) */}
        <div className="flex shrink-0 rounded-full border border-line bg-surface/60 p-0.5 text-sm font-medium">
          {(["manual", "continuous"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              disabled={busy}
              className={`rounded-full px-3 py-1 transition-colors duration-[120ms] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                mode === m
                  ? "bg-accent text-white"
                  : "text-ink-700 hover:text-ink-900"
              }`}
            >
              {m === "manual" ? "Viesteittäin" : "Jatkuva"}
            </button>
          ))}
        </div>
      </header>

      {mode === "manual" ? (
        <ManualView
          chat={chat}
          status={status}
          statusLabel={statusLabel}
          error={error}
          onStart={startRecording}
          onStop={stopRecording}
          messagesEndRef={messagesEndRef}
        />
      ) : (
        <ContinuousView
          active={convoActive}
          phase={convoPhase}
          error={error}
          onStart={startContinuous}
          onStop={stopContinuous}
        />
      )}
    </div>
  );
}

function ManualView({
  chat,
  status,
  statusLabel,
  error,
  onStart,
  onStop,
  messagesEndRef,
}: {
  chat: Chat;
  status: ManualStatus;
  statusLabel: string;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <>
      <main className="mx-auto w-full max-w-[720px] flex-1 px-4 py-6 pb-48">
        {chat.messages.length === 0 ? (
          <div className="mt-16 text-center text-ink-500">
            <p>Paina toistopainiketta ja ala puhua suomea.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {chat.messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user" ? "flex justify-end" : "flex justify-start"
                }
              >
                <div
                  className={
                    m.role === "user"
                      ? "glass-accent max-w-[80%] rounded-lg rounded-br-sm px-4 py-2.5 leading-relaxed text-accent-ink"
                      : "glass max-w-[80%] rounded-lg rounded-bl-sm px-4 py-2.5 leading-relaxed text-ink-900"
                  }
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-bg px-4 pb-8 pt-6">
        {error && (
          <p className="max-w-md text-center text-sm text-danger">{error}</p>
        )}
        {status === "processing" && (
          <p className="text-sm font-medium text-ink-500">{statusLabel}</p>
        )}

        {status === "recording" ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="Lopeta nauhoitus"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-danger text-white shadow-[0_8px_24px_-6px_rgba(193,85,63,0.5)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
          >
            <span className="h-5 w-5 rounded-[3px] bg-white" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onStart}
            disabled={status === "processing"}
            aria-label="Aloita nauhoitus"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </button>
        )}
        <p className="text-xs font-medium text-ink-500">
          {status === "recording"
            ? "Nauhoitetaan — paina lopettaaksesi"
            : status === "processing"
              ? "Odota hetki…"
              : "Paina ja puhu"}
        </p>
      </div>
    </>
  );
}

function ContinuousView({
  active,
  phase,
  error,
  onStart,
  onStop,
}: {
  active: boolean;
  phase: ConvoPhase;
  error: string | null;
  onStart: () => void;
  onStop: () => void;
}) {
  const phaseLabel: Record<ConvoPhase, string> = {
    idle: "Valmis aloittamaan",
    listening: "Kuuntelen…",
    processing: "Mietin…",
    speaking: "Puhun…",
  };

  // The orb pulses while listening/speaking to signal the hands-free flow.
  const animate =
    active && (phase === "listening" || phase === "speaking")
      ? "animate-pulse"
      : "";

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 text-center">
      <div
        className={`flex h-44 w-44 items-center justify-center rounded-full ring-4 transition-colors duration-[220ms] ${animate} ${
          phase === "listening"
            ? "bg-success-soft text-success ring-success/40"
            : phase === "speaking"
              ? "bg-accent-soft text-accent-ink ring-accent/40"
              : phase === "processing"
                ? "bg-[color-mix(in_srgb,var(--color-warning)_16%,transparent)] text-warning ring-warning/40"
                : "bg-surface text-ink-500 ring-line"
        }`}
      >
        <svg
          width="52"
          height="52"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
          <path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4" />
        </svg>
      </div>

      <p className="text-lg font-semibold text-ink-900">{phaseLabel[phase]}</p>

      {error && <p className="max-w-md text-sm text-danger">{error}</p>}

      {active ? (
        <button
          type="button"
          onClick={onStop}
          className="rounded-md bg-danger px-8 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(193,85,63,0.5)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2"
        >
          Lopeta keskustelu
        </button>
      ) : (
        <button
          type="button"
          onClick={onStart}
          className="rounded-md bg-accent px-8 py-3 font-medium text-white shadow-[0_8px_24px_-6px_rgba(224,122,75,0.5)] transition-transform hover:scale-105 hover:bg-accent-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          Aloita keskustelu
        </button>
      )}

      <p className="max-w-xs text-xs font-medium text-ink-500">
        Jatkuva tila kuuntelee ja vastaa automaattisesti. Puhu vapaasti — pysähdy
        hetkeksi, niin vastaan.
      </p>
    </main>
  );
}
