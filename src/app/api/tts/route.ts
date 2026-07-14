// Text-to-speech: speaks the assistant's Finnish reply using ElevenLabs with the
// configured speaker voice. Returns raw MP3 audio.

// Speaker voice. The requested library voices (Dkbbg7k9Ir9TNzn5GYLp,
// GdUwr3tVJwSb22ROvLCr) require a paid ElevenLabs plan; on the free tier they
// return 402. Default to "Sarah", a premade voice available on the free tier,
// and allow overriding via env once the account is upgraded.
const SPEAKER_VOICE_ID =
  process.env.ELEVEN_LABS_VOICE_ID || "EXAVITQu4vr4xnSDxMaL";

export async function POST(request: Request) {
  const apiKey = process.env.ELEVEN_LABS_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "ELEVEN_LABS_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const { text } = (await request.json()) as { text?: string };
  if (!text) {
    return Response.json({ error: "Missing 'text'." }, { status: 400 });
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${SPEAKER_VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        // Multilingual model supports Finnish.
        model_id: "eleven_multilingual_v2",
      }),
    },
  );

  if (!res.ok) {
    const detail = await res.text();
    return Response.json(
      { error: `Speech synthesis failed: ${detail}` },
      { status: res.status },
    );
  }

  return new Response(await res.arrayBuffer(), {
    headers: { "Content-Type": "audio/mpeg" },
  });
}
