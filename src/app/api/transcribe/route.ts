// Speech-to-text: takes the user's recorded audio and transcribes it as Finnish
// using ElevenLabs' Scribe model. The API key stays server-side.

import { requirePracticeAccess, transcriptionLimitReached } from "@/lib/practice-access";
import { reserveTranscription } from "@/lib/usage";

const ELEVEN_LABS_STT_URL = "https://api.elevenlabs.io/v1/speech-to-text";

// Scribe bills by audio length. 4 MB is several minutes of browser-recorded
// Opus, well past any exam answer (and under Vercel's 4.5 MB body limit).
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

function tooLarge() {
  return Response.json(
    { error: "The recording is too long. Please keep your answer to a few minutes." },
    { status: 413 },
  );
}

export async function POST(request: Request) {
  // Checked here too (not only in /api/evaluate) so users over the free limit
  // don't spend a transcription before being turned away.
  const access = await requirePracticeAccess(request);
  if ("denied" in access) return access.denied;

  const apiKey = process.env.ELEVEN_LABS_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "ELEVEN_LABS_API_KEY is not configured." },
      { status: 500 },
    );
  }

  // Reject oversized uploads before buffering the body.
  if (Number(request.headers.get("content-length")) > MAX_AUDIO_BYTES + 64 * 1024) {
    return tooLarge();
  }

  const incoming = await request.formData().catch(() => null);
  const audio = incoming?.get("audio");
  if (!(audio instanceof File) || audio.size === 0) {
    return Response.json({ error: "Missing 'audio' file." }, { status: 400 });
  }
  if (audio.size > MAX_AUDIO_BYTES) return tooLarge();
  if (audio.type && !/^(audio|video)\//.test(audio.type)) {
    return Response.json({ error: "Unsupported audio format." }, { status: 415 });
  }

  // Every transcription is metered (separately from rated answers), so this
  // endpoint can't be called in a loop on one free practice. The slot is given
  // back if the call fails.
  const release = await reserveTranscription(access.subject);
  if (!release) return transcriptionLimitReached();

  try {
    const res = await transcribe(audio, apiKey);
    if (!res.ok) await release();
    return res;
  } catch (err) {
    await release();
    throw err;
  }
}

async function transcribe(audio: File, apiKey: string): Promise<Response> {

  const form = new FormData();
  form.append("file", audio, "recording.webm");
  form.append("model_id", "scribe_v1");
  form.append("language_code", "fin");

  // The call to ElevenLabs can fail before we ever get a response — a connect
  // timeout, DNS hiccup or dropped connection. Those throw instead of returning
  // a Response, so without this guard the route would emit an empty 500 body
  // and the client's `res.json()` would die with "Unexpected end of JSON
  // input", hiding the real cause. Catch it, and retry once for transient
  // network blips (transcription is idempotent, so a retry is safe).
  let res: Response;
  try {
    res = await callEleven(form, apiKey);
  } catch (err) {
    if (isTransientNetworkError(err)) {
      try {
        res = await callEleven(form, apiKey);
      } catch {
        return networkErrorResponse();
      }
    } else {
      return networkErrorResponse();
    }
  }

  if (!res.ok) {
    const detail = await res.text();
    return Response.json(
      { error: `Transcription failed: ${detail}` },
      { status: res.status },
    );
  }

  const data = (await res.json()) as { text?: string };
  return Response.json({ text: data.text ?? "" });
}

// One attempt at the ElevenLabs STT call, with an explicit timeout so a stalled
// connection fails fast and clearly instead of hanging on undici's defaults.
function callEleven(form: FormData, apiKey: string): Promise<Response> {
  return fetch(ELEVEN_LABS_STT_URL, {
    method: "POST",
    headers: { "xi-api-key": apiKey },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });
}

function isTransientNetworkError(err: unknown): boolean {
  const code =
    err instanceof Error && "cause" in err && err.cause instanceof Error
      ? (err.cause as { code?: string }).code
      : undefined;
  return (
    code === "UND_ERR_CONNECT_TIMEOUT" ||
    code === "ECONNRESET" ||
    code === "ETIMEDOUT" ||
    (err instanceof Error && err.name === "TimeoutError")
  );
}

function networkErrorResponse(): Response {
  return Response.json(
    {
      error:
        "Puheentunnistuspalveluun ei juuri nyt saada yhteyttä. Tarkista verkkoyhteys ja yritä uudelleen.",
    },
    { status: 503 },
  );
}
