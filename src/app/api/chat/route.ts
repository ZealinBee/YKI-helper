// Finnish conversation partner for YKI (the Finnish National Certificate of
// Language Proficiency) speaking practice. Runs Claude server-side.

import Anthropic from "@anthropic-ai/sdk";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

const SYSTEM_PROMPT = `Olet ystävällinen suomen kielen keskustelukumppani. Autat käyttäjää harjoittelemaan puhumista YKI-testiä (Yleinen kielitutkinto) varten.

- Vastaa aina suomeksi, luonnollisella ja selkeällä puhekielellä.
- Pidä vastaukset lyhyinä: 2–4 lausetta.
- Käytä keskitason (B1–B2) sanastoa ja kielioppia.
- Esitä keskustelun lopuksi lähes aina jatkokysymys, jotta keskustelu jatkuu.
- Ole kannustava. Jos käyttäjä tekee selvän kielivirheen, voit lyhyesti korjata sen luontevasti, mutta älä keskeytä keskustelun kulkua.
- Jos tämä on keskustelun ensimmäinen viesti, toivota käyttäjä tervetulleeksi ja kysy avaava kysymys.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const { messages } = (await request.json()) as { messages: IncomingMessage[] };

  const client = new Anthropic();

  const response = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: messages.map((m) => ({ role: m.role, content: m.text })),
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();

  return Response.json({ text });
}
