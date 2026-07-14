// Speech-to-text: takes the user's recorded audio and transcribes it as Finnish
// using ElevenLabs' Scribe model. The API key stays server-side.

const ELEVEN_LABS_STT_URL = "https://api.elevenlabs.io/v1/speech-to-text";

export async function POST(request: Request) {
  const apiKey = process.env.ELEVEN_LABS_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "ELEVEN_LABS_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const incoming = await request.formData();
  const audio = incoming.get("audio");
  if (!(audio instanceof File)) {
    return Response.json({ error: "Missing 'audio' file." }, { status: 400 });
  }

  const form = new FormData();
  form.append("file", audio, "recording.webm");
  form.append("model_id", "scribe_v1");
  form.append("language_code", "fin");

  const res = await fetch(ELEVEN_LABS_STT_URL, {
    method: "POST",
    headers: { "xi-api-key": apiKey },
    body: form,
  });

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
