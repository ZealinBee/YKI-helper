"use client";

// Free-form scratch notes, written during thinking time and read while
// speaking. Used by the practice screen, which saves them per task, and the
// mock exam, where every task starts with a blank sheet.

import { useI18n } from "@/i18n/client";

export default function NotesField({
  value,
  onChange,
  speaking,
}: {
  value: string;
  onChange: (next: string) => void;
  /** True while recording, when written notes get a stronger outline. */
  speaking: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="mt-10 max-w-[60ch]">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="task-notes" className="label">
          {t.practice.notes.label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-sm text-sm text-ink-500 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t.practice.notes.clear}
          </button>
        )}
      </div>
      <textarea
        id="task-notes"
        lang="fi"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder={t.practice.notes.placeholder}
        className={`mt-3 block w-full resize-y rounded-md border bg-surface px-4 py-3 text-[17px] leading-relaxed text-ink-900 placeholder:text-[15px] placeholder:text-ink-300 transition-colors focus:border-ink-500 focus:outline-none ${
          speaking && value ? "border-ink-300" : "border-line"
        }`}
      />
    </div>
  );
}
