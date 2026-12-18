#!/usr/bin/env node
// Side-by-side speech-to-text test: ElevenLabs Scribe (what production uses)
// vs Groq-hosted Whisper, on the same Finnish recordings.
//
// The question it answers: does the cheaper model keep the learner's actual
// mistakes, or does it "clean up" the Finnish so Claude ends up grading an
// answer better than the one spoken?
//
// Usage:
//   node --env-file=.env scripts/stt-compare.mjs <audio files or folders...>
//
// For each recording you can add a reference transcript next to it with the
// same name and a .txt extension (answer1.webm -> answer1.txt). Write exactly
// what was said, mistakes included. With a reference, the script reports
// word error rate (WER) per engine and marks every word each engine got
// wrong. Without one, it just prints the transcripts side by side.
//
// Env: ELEVEN_LABS_API_KEY, GROQ_API_KEY (console.groq.com -> API Keys).
// Optional: ELEVEN_MODELS (default "scribe_v1"), GROQ_MODELS (default
// "whisper-large-v3-turbo,whisper-large-v3"), both comma-separated.

import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const AUDIO_EXT = new Set([".webm", ".ogg", ".opus", ".mp3", ".m4a", ".mp4", ".wav", ".flac", ".mpeg", ".mpga"]);

const ELEVEN_MODELS = list(process.env.ELEVEN_MODELS ?? "scribe_v1");
const GROQ_MODELS = list(process.env.GROQ_MODELS ?? "whisper-large-v3-turbo,whisper-large-v3");

function list(s) {
  return s.split(",").map((x) => x.trim()).filter(Boolean);
}

// ---------- engines ----------

async function elevenlabs(model, file) {
  const key = process.env.ELEVEN_LABS_API_KEY;
  if (!key) throw new Error("ELEVEN_LABS_API_KEY not set");
  const form = new FormData();
  form.append("file", file.blob, file.name);
  form.append("model_id", model);
  form.append("language_code", "fin"); // same settings as src/app/api/transcribe/route.ts
  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": key },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).text ?? "";
}

async function groq(model, file) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY not set");
  const form = new FormData();
  form.append("file", file.blob, file.name);
  form.append("model", model);
  form.append("language", "fi");
  form.append("temperature", "0");
  form.append("response_format", "json");
  // No `prompt`: a prompt biases Whisper toward "correct" text, which is the
  // exact behaviour we're testing for.
  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).text ?? "";
}

const ENGINES = [
  ...ELEVEN_MODELS.map((m) => ({ label: `elevenlabs:${m}`, run: (f) => elevenlabs(m, f) })),
  ...GROQ_MODELS.map((m) => ({ label: `groq:${m}`, run: (f) => groq(m, f) })),
];

// ---------- scoring ----------

// Lowercase and drop punctuation so WER counts word choices and endings
// (what matters for grading), not commas or capital letters.
function words(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

// Word-level edit-distance alignment. Returns the error count and an inline
// diff: [-ref +hyp] for a substitution, [-ref] for a dropped word, [+hyp]
// for an added one.
function align(refText, hypText) {
  const r = words(refText);
  const h = words(hypText);
  const d = Array.from({ length: r.length + 1 }, (_, i) => [i, ...Array(h.length).fill(0)]);
  for (let j = 1; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= r.length; i++) {
    for (let j = 1; j <= h.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1),
      );
    }
  }
  const out = [];
  let i = r.length;
  let j = h.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1)) {
      out.push(r[i - 1] === h[j - 1] ? r[i - 1] : `[-${r[i - 1]} +${h[j - 1]}]`);
      i--;
      j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      out.push(`[-${r[i - 1]}]`);
      i--;
    } else {
      out.push(`[+${h[j - 1]}]`);
      j--;
    }
  }
  const errors = d[r.length][h.length];
  return { errors, refWords: r.length, wer: r.length ? errors / r.length : 0, diff: out.reverse().join(" ") };
}

// ---------- main ----------

async function collect(inputs) {
  const files = [];
  for (const p of inputs) {
    const s = await stat(p);
    if (s.isDirectory()) {
      for (const name of (await readdir(p)).sort()) {
        if (AUDIO_EXT.has(path.extname(name).toLowerCase())) files.push(path.join(p, name));
      }
    } else {
      files.push(p);
    }
  }
  return files;
}

async function loadReference(audioPath) {
  const txt = audioPath.slice(0, -path.extname(audioPath).length) + ".txt";
  try {
    return (await readFile(txt, "utf8")).trim();
  } catch {
    return null;
  }
}

async function main() {
  const inputs = process.argv.slice(2);
  if (!inputs.length) {
    console.error("Usage: node --env-file=.env scripts/stt-compare.mjs <audio files or folders...>");
    process.exit(1);
  }
  const files = await collect(inputs);
  if (!files.length) {
    console.error("No audio files found.");
    process.exit(1);
  }

  const totals = Object.fromEntries(ENGINES.map((e) => [e.label, { errors: 0, refWords: 0, ms: 0, failed: 0 }]));
  const report = [];

  for (const audioPath of files) {
    const name = path.basename(audioPath);
    const blob = new Blob([await readFile(audioPath)]);
    const reference = await loadReference(audioPath);

    console.log(`\n${"=".repeat(78)}\n${name}${reference ? "" : "   (no reference .txt — transcripts only)"}`);
    if (reference) console.log(`\n  REFERENCE  ${reference}`);

    // The engines run in parallel for each file.
    const results = await Promise.all(
      ENGINES.map(async (e) => {
        const t0 = performance.now();
        try {
          const text = await e.run({ blob, name });
          return { label: e.label, text, ms: performance.now() - t0 };
        } catch (err) {
          return { label: e.label, error: String(err.message ?? err), ms: performance.now() - t0 };
        }
      }),
    );

    const entry = { file: name, reference, results: [] };
    for (const r of results) {
      const t = totals[r.label];
      console.log(`\n  ${r.label}  (${(r.ms / 1000).toFixed(1)}s)`);
      if (r.error) {
        t.failed++;
        console.log(`    ERROR ${r.error}`);
        entry.results.push(r);
        continue;
      }
      t.ms += r.ms;
      console.log(`    ${r.text}`);
      if (reference) {
        const a = align(reference, r.text);
        t.errors += a.errors;
        t.refWords += a.refWords;
        console.log(`    WER ${(a.wer * 100).toFixed(1)}%  (${a.errors}/${a.refWords} words)`);
        console.log(`    diff vs reference: ${a.diff}`);
        entry.results.push({ ...r, ...a });
      } else {
        entry.results.push(r);
      }
    }
    report.push(entry);
  }

  console.log(`\n${"=".repeat(78)}\nSUMMARY (${files.length} file${files.length === 1 ? "" : "s"})\n`);
  for (const [label, t] of Object.entries(totals)) {
    const ok = files.length - t.failed;
    const wer = t.refWords ? `WER ${((t.errors / t.refWords) * 100).toFixed(1)}%` : "WER n/a";
    const avg = ok ? `avg ${(t.ms / ok / 1000).toFixed(1)}s` : "";
    console.log(`  ${label.padEnd(34)} ${wer.padEnd(24)} ${avg}${t.failed ? `  ${t.failed} failed` : ""}`);
  }
  console.log(
    "\nLower WER means closer to what was actually said. In the diffs, an engine that\n" +
      "keeps the learner's mistakes shows few marks on the mistaken words. One that\n" +
      "silently fixes the grammar shows [-wrong +corrected] pairs.",
  );

  const out = `stt-compare-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  await writeFile(out, JSON.stringify(report, null, 2));
  console.log(`\nFull results saved to ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
