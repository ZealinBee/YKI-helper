"use client";

// Playback for the learner's own recording, styled to the design system
// instead of the browser's default control: an ink play button, a hairline
// scrubber, mm:ss, and a speed toggle (slower replay helps when listening for
// one's own mistakes).
//
// The scrubber is a real <input type="range"> laid invisibly over the drawn
// track, so keyboard and screen-reader seeking work for free.

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";

const SPEEDS = [1, 0.75, 1.25];

function formatTime(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  return `${Math.floor(safe / 60)}:${(safe % 60).toString().padStart(2, "0")}`;
}

export default function AudioPlayer({
  src,
  label,
}: {
  src: string;
  /** Accessible name for the player (defaults to "Your recording"). */
  label?: string;
}) {
  const { t, fmt } = useI18n();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  // True while probing a MediaRecorder WebM whose duration reads as Infinity.
  const probingRef = useRef(false);

  // A new recording: reset the UI (the element reloads on its own).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on new src
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [src]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  function onLoadedMetadata() {
    const audio = audioRef.current;
    if (!audio) return;
    // Loading a new source resets the rate, so re-apply the chosen speed.
    audio.playbackRate = speed;
    if (Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
      return;
    }
    // Chrome's MediaRecorder writes WebM without a duration header, so it
    // reports Infinity until the file has been read to the end. Seeking far
    // past the end forces the browser to work it out.
    probingRef.current = true;
    audio.currentTime = Number.MAX_SAFE_INTEGER;
  }

  function onDurationChange() {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    setDuration(audio.duration);
    if (probingRef.current) {
      probingRef.current = false;
      audio.currentTime = 0;
    }
  }

  function onTimeUpdate() {
    const audio = audioRef.current;
    if (!audio || probingRef.current) return;
    setCurrent(audio.currentTime);
  }

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (duration && audio.currentTime >= duration) audio.currentTime = 0;
      try {
        await audio.play();
      } catch {
        setPlaying(false);
      }
    } else {
      audio.pause();
    }
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrent(value);
  }

  function cycleSpeed() {
    setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length]);
  }

  const progress = duration > 0 ? Math.min(1, current / duration) : 0;

  return (
    <div role="group" aria-label={label ?? t.practice.player.label} className="flex w-full items-center gap-4">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={onLoadedMetadata}
        onDurationChange={onDurationChange}
        onTimeUpdate={onTimeUpdate}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(duration);
        }}
        className="hidden"
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.practice.player.pause : t.practice.player.play}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-900 text-white transition-colors duration-150 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="5" y="4" width="4.5" height="16" rx="1" />
            <rect x="14.5" y="4" width="4.5" height="16" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="translate-x-px">
            <path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5z" />
          </svg>
        )}
      </button>

      <span dir="ltr" className="w-[5.5rem] shrink-0 text-sm tabular-nums text-ink-700 rtl:text-end">
        {formatTime(current)}
        <span className="text-ink-300"> / {formatTime(duration)}</span>
      </span>

      {/* Drawn track; the range input on top handles pointer + keyboard.
          Kept left-to-right in RTL languages, so the drawn fill, the knob and
          the native range input always move the same way. */}
      <div dir="ltr" className="relative flex h-10 min-w-0 flex-1 items-center">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(current, duration || 0)}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!duration}
          aria-label={t.practice.player.seek}
          aria-valuetext={fmt(t.practice.player.position, {
            current: formatTime(current),
            total: formatTime(duration),
          })}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
        />
        <div className="relative h-0.5 w-full rounded-full bg-line">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-ink-900"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        {/* Knob: a direct sibling of the input so peer-* states apply. */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-ink-900 transition-opacity duration-150 peer-hover:opacity-100 peer-focus-visible:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-accent ${
            playing || current > 0 ? "opacity-100" : "opacity-0"
          }`}
          style={{ left: `${progress * 100}%` }}
        />
      </div>

      <button
        type="button"
        onClick={cycleSpeed}
        aria-label={fmt(t.practice.player.speedAria, { speed })}
        title={t.practice.player.speed}
        className="h-8 w-12 shrink-0 rounded-md border border-line text-sm tabular-nums text-ink-700 transition-colors duration-150 hover:border-ink-300 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {speed}×
      </button>
    </div>
  );
}
