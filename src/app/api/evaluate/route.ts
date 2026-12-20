// Evaluates a learner's spoken answer to a YKI keskitaso speaking task. Claude
// acts as a friendly YKI examiner: it estimates the proficiency level, points
// out strengths, corrects concrete language errors, and offers a model answer.
// The API key stays server-side.
//
// Structured output is forced via a single tool call — Claude must call
// `anna_palaute` with input matching FEEDBACK_SCHEMA, so the handler gets a
// validated object back instead of having to parse free-form text.

import Anthropic from "@anthropic-ai/sdk";
import { after } from "next/server";
import { limitWall, trackOnce } from "@/lib/funnel";
import { getPracticeSubject, practiceLimitReached } from "@/lib/practice-access";
import { isLocale, type Locale } from "@/i18n/config";
import { MISTAKE_TYPES } from "@/lib/mistakes";
import { CATEGORY_LABELS, getTask, type SpeakingTask } from "@/lib/speaking-tasks";
import { getUsage, reservePractice, type PracticeSubject } from "@/lib/usage";

// Finnish speech runs roughly 1,000 characters a minute, so this covers an
// answer far past the exam's speaking time (and anything a 4 MB recording can
// produce) while keeping each request's token cost bounded.
const MAX_TRANSCRIPT_CHARS = 6000;

const FEEDBACK_SCHEMA = {
  type: "object" as const,
  properties: {
    level: {
      type: "integer",
      enum: [1, 2, 3, 4, 5, 6],
      description: "YKI-taitotaso 1–6. Keskitaso on 3–4.",
    },
    levelLabel: {
      type: "string",
      description: 'Lyhyt kuvaus tasosta palautekielellä, esim. suomeksi "Keskitaso (taso 3)".',
    },
    overall: {
      type: "string",
      description: "Kannustava yhteenveto suorituksesta palautekielellä, 2–3 lausetta.",
    },
    strengths: {
      type: "array",
      items: { type: "string" },
      description: "Asiat, jotka opiskelija teki hyvin (palautekielellä).",
    },
    corrections: {
      type: "array",
      description:
        "Konkreettiset korjaukset. Korjaa sekä kielioppivirheet että väärät tai epäluontevat sanavalinnat. Jos opiskelija käyttää väärää sanaa tai sana ei sovi asiayhteyteen, ehdota parempi ja luontevampi sana. ÄLÄ korjaa puhekieltä kirjakieleksi: puhekieliset muodot (esim. mä, sä, me mennään, tosi kiva) ovat täysin hyväksyttäviä puhesuorituksessa eivätkä ole virheitä.",
      items: {
        type: "object",
        properties: {
          original: { type: "string", description: "Mitä opiskelija sanoi." },
          corrected: {
            type: "string",
            description:
              "Luonteva korjattu muoto. Korjaa tarvittaessa myös sanavalinta, ei pelkkää kielioppia.",
          },
          explanation: {
            type: "string",
            description:
              "Lyhyt, selkeä selitys palautekielellä. Jos kyse on sanavalinnasta, kerro miksi ehdotettu sana on parempi.",
          },
          type: {
            type: "string",
            enum: [...MISTAKE_TYPES],
            description:
              "Virheen tyyppi: case = sijamuoto (esim. partitiivi, genetiivi, paikallissijat, objektin sija); verb = verbin muoto (aikamuoto, persoonamuoto, modus, passiivi, kieltomuoto, infinitiivi, verbin rektio); word_form = sanan taivutus tai muodostus (astevaihtelu, vartalo, monikon muodostus, possessiivisuffiksi); agreement = kongruenssi (subjektin ja verbin tai attribuutin ja pääsanan yhteensopivuus); word_order = sanajärjestys; word_choice = väärä tai epäluonteva sana tai ilmaus; structure = lauserakenne (puuttuva tai ylimääräinen sana, konjunktio, sivulause); other = muu.",
          },
        },
        required: ["original", "corrected", "explanation", "type"],
        additionalProperties: false,
      },
    },
    polishedText: {
      type: "string",
      description:
        "Opiskelijan OMA vastaus viimeisteltynä. Säilytä opiskelijan oma sisältö, tyyli, sävy ja rakenne mahdollisimman tarkasti. Korjaa vain kielioppivirheet ja hio kieli sujuvaksi, hyväksi YKI-tason 4 vastaukseksi. Älä lisää uusia ajatuksia, älä poista opiskelijan omia ajatuksia äläkä muuta puhetyyliä. Säilytä opiskelijan puhekieliset muodot (esim. mä, sä, me mennään) — älä muuta niitä kirjakieleksi. Kyseessä ei ole uusi malliesimerkki vaan opiskelijan oma teksti paranneltuna.",
    },
    improvedAnswer: {
      type: "string",
      description: "Malliesimerkki hyvästä keskitason vastauksesta.",
    },
    tips: {
      type: "array",
      items: { type: "string" },
      description: "Muutama vinkki seuraavaa kertaa varten (palautekielellä).",
    },
    criteria: {
      type: "object",
      description:
        "Osa-alueittaiset arviot YKI-asteikolla 1–6. Arvioi jokainen osa-alue erikseen; ne voivat poiketa kokonaistasosta.",
      properties: {
        fluency: {
          type: "integer",
          enum: [1, 2, 3, 4, 5, 6],
          description: "Sujuvuus: puheen eteneminen, vastauksen pituus ja yhtenäisyys.",
        },
        vocabulary: {
          type: "integer",
          enum: [1, 2, 3, 4, 5, 6],
          description: "Sanasto: sanaston laajuus ja tarkkuus.",
        },
        grammar: {
          type: "integer",
          enum: [1, 2, 3, 4, 5, 6],
          description: "Kielioppi: rakenteiden hallinta ja virheettömyys.",
        },
        task: {
          type: "integer",
          enum: [1, 2, 3, 4, 5, 6],
          description: "Tehtävänanto: vastaako puhe tehtävään kattavasti ja asiaankuuluvasti.",
        },
      },
      required: ["fluency", "vocabulary", "grammar", "task"],
      additionalProperties: false,
    },
  },
  required: [
    "level",
    "levelLabel",
    "overall",
    "strengths",
    "corrections",
    "polishedText",
    "improvedAnswer",
    "tips",
    "criteria",
  ],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `Olet ystävällinen ja kannustava YKI-tutkinnon (Yleinen kielitutkinto) puhumisen arvioija. Arvioit opiskelijan puhesuorituksen keskitason (taitotasot 3–4, B1–B2) mittapuulla.

- Kirjoita selkeällä ja kannustavalla kielellä. Palautekieli kerrotaan ohjeiden lopussa.
- Arvioi taso YKI-asteikolla 1–6. Keskitaso on 3–4.
- Opiskelijan vastaus on muunnettu puheesta tekstiksi, joten älä arvostele välimerkkejä, isoja kirjaimia tai selviä puheentunnistuksen virheitä. Keskity kielioppiin, sanastoon, sujuvuuteen ja siihen, vastaako puhe tehtävänantoon.
- Poimi korjaukset suoraan opiskelijan omasta vastauksesta. Korjaa sekä kielioppivirheet että väärät tai epäluontevat sanavalinnat: jos opiskelija käyttää väärää tai asiayhteyteen sopimatonta sanaa, ehdota luontevampi sana ja selitä lyhyesti, miksi se on parempi.
- TÄRKEÄÄ: Kyseessä on puhesuoritus, joten puhekieli on täysin hyväksyttävää. ÄLÄ korjaa puhekielisiä muotoja kirjakieleksi (esim. "mä" → "minä", "me mennään" → "me menemme", "sit" → "sitten", "tosi" → "todella"). Korjaa vain oikeita virheitä: kielioppivirheet, jotka eivät kuulu puhekieleenkään, sekä väärät sanavalinnat.
- Anna kentässä polishedText opiskelijan OMA vastaus viimeisteltynä: säilytä sama sisältö, tyyli, sävy ja rakenne, mutta korjaa kielioppivirheet ja hio kieli sujuvaksi, hyväksi YKI-tason 4 vastaukseksi. Älä muuta tekstiä paljon — älä lisää uusia ajatuksia äläkä muuta puhetyyliä, vaan paranna vain kieltä. Säilytä puhekieliset muodot sellaisenaan. Tämä ei ole uusi mallivastaus vaan opiskelijan oma teksti korjattuna.
- Anna malliesimerkki, joka on keskitasoa (B1–B2) — ei liian vaikea. Sen tulee vastata samaan tehtävänantoon.
- Ole rehellinen mutta rohkaiseva. Jos vastaus on hyvin lyhyt tai ei liity aiheeseen, sano se ystävällisesti ja neuvo, miten sitä voi laajentaa.
- Merkitse jokaiselle korjaukselle virheen tyyppi (type) ja anna osa-alueittaiset arviot (criteria).
- Kutsu aina työkalua anna_palaute ja anna palaute sen kautta.`;

/**
 * Language the explanations are written in, by interface locale. English
 * and Finnish keep the original Finnish-only feedback; other interfaces get
 * explanations their readers can follow, since a B1 learner often can't yet
 * parse a grammar explanation written in Finnish.
 */
const EXPLANATION_LANGUAGE: Partial<Record<Locale, string>> = {
  ru: "venäjä (русский)",
  uk: "ukraina (українська)",
  et: "viro (eesti)",
  ar: "arabia (العربية, moderni yleisarabia)",
  fa: "persia (فارسی)",
  so: "somali (Soomaali)",
  zh: "kiina (简体中文)",
  vi: "vietnam (Tiếng Việt)",
};

/** The feedback language for a request, or Finnish. */
function feedbackLanguage(value: unknown): Locale {
  return isLocale(value) && value in EXPLANATION_LANGUAGE ? value : "fi";
}

/**
 * Repeats the feedback language at the end of the request. Stated only in a
 * long Finnish system prompt, Haiku sometimes wrote the summary, strengths
 * and tips in Finnish anyway and only the explanations in the asked language.
 */
function languageReminder(language: Locale): string {
  const name = EXPLANATION_LANGUAGE[language];
  if (!name) return "";
  return `

Palautekieli: ${name}. Kirjoita levelLabel, overall, jokainen strengths- ja tips-kohta sekä jokainen explanation kielellä ${name}, ei suomeksi. Vain original, corrected, polishedText ja improvedAnswer ovat suomeksi.`;
}

function systemPrompt(language: Locale): string {
  const name = EXPLANATION_LANGUAGE[language];
  if (!name) {
    return `${SYSTEM_PROMPT}

Palautekieli: suomi. Kirjoita kaikki kentät suomeksi, selkeällä suomella.`;
  }
  return `${SYSTEM_PROMPT}

Palautekieli: ${name}. Opiskelija ymmärtää tätä kieltä paremmin kuin suomea.
- Kirjoita kentät levelLabel, overall, strengths, tips ja jokaisen korjauksen explanation kielellä ${name}.
- Kun mainitset kieliopin termin, lisää suomenkielinen termi sulkeisiin, esim. partitiivi tai konsonanttivaihtelu, jotta opiskelija oppii tunnistamaan sen.
- Kun lainaat suomenkielisiä sanoja tai muotoja selityksessä, kirjoita ne suomeksi sellaisenaan.
- Kentät original, corrected, polishedText ja improvedAnswer kirjoitetaan AINA suomeksi, palautekielestä riippumatta.`;
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not configured." },
      { status: 500 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    taskId?: unknown;
    transcript?: unknown;
    /** Interface locale; picks the language of the explanations. */
    locale?: unknown;
  } | null;

  // The task text is looked up server-side by id, never taken from the client,
  // so the prompt can't be swapped for arbitrary instructions or padded out.
  const task = typeof body?.taskId === "string" ? getTask(body.taskId) : undefined;
  if (!task) {
    return Response.json({ error: "Unknown task." }, { status: 400 });
  }

  const transcript = typeof body?.transcript === "string" ? body.transcript.trim() : "";
  if (!transcript) {
    return Response.json({ error: "Missing 'transcript'." }, { status: 400 });
  }
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return Response.json(
      { error: "The answer is too long to rate. Please keep it to a few minutes." },
      { status: 413 },
    );
  }

  // Each rated answer counts toward the free allowance. The slot is reserved
  // up front and released if rating fails, so errors don't use it up.
  // Signed-out visitors are counted by an anonymous cookie.
  const subject = await getPracticeSubject(request);
  const release = await reservePractice(subject);
  if (!release) return practiceLimitReached(subject);

  try {
    const res = await rate(task, transcript, feedbackLanguage(body?.locale));
    if (!res.ok) await release();
    else after(() => trackRatedAnswer(subject));
    return res;
  } catch (err) {
    await release();
    throw err;
  }
}

/**
 * Funnel events for a successful rating: the learner's first rated answer,
 * and the free limit when this answer used up the last free one.
 */
async function trackRatedAnswer(subject: PracticeSubject) {
  await trackOnce("first_rated_answer", subject);
  const usage = await getUsage(subject);
  if (!usage.pro && usage.remaining === 0) {
    await trackOnce("limit_hit", subject, { wall: limitWall(subject) });
  }
}

async function rate(
  task: SpeakingTask,
  transcript: string,
  language: Locale,
): Promise<Response> {
  const client = new Anthropic();

  const response = await client.messages.create({
    model: "claude-haiku-5-5",
    // The feedback JSON (strengths, per-error corrections, a model answer, tips)
    // can get long in Finnish; keep headroom so improvedAnswer/tips near the end
    // of the tool call aren't cut off mid-generation.
    max_tokens: 8192,
    system: systemPrompt(language),
    tools: [
      {
        name: "anna_palaute",
        description:
          "Anna opiskelijalle jäsennelty arvio ja palaute puhesuorituksesta.",
        input_schema: FEEDBACK_SCHEMA,
        // Constrained decoding: the tool input is guaranteed to match the
        // schema. Without it Haiku occasionally emitted malformed calls (e.g.
        // `strengths` as one string with leaked `<parameter name="item">`
        // markup, and `polishedText` missing entirely).
        strict: true,
      },
    ],
    tool_choice: { type: "tool", name: "anna_palaute" },
    messages: [
      {
        role: "user",
        content: `Tehtävätyyppi: ${CATEGORY_LABELS[task.category]}
Tehtävän aihe: ${task.title}

Tehtävänanto:
${task.prompt}

Opiskelijan vastaus (puheesta tekstiksi):
"${transcript}"

Arvioi vastaus ja anna palaute.${languageReminder(language)}`,
      },
    ],
  });

  if (response.stop_reason === "max_tokens") {
    console.warn("evaluate: feedback hit max_tokens; tool input may be incomplete");
  }

  const block = response.content.find((b) => b.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    return Response.json(
      { error: "Evaluation failed: no structured feedback returned." },
      { status: 502 },
    );
  }

  return Response.json({ feedback: { ...normalizeFeedback(block.input), feedbackLanguage: language } });
}

// The tool schema asks for arrays, but the model occasionally returns a single
// string (or omits a field) for list-shaped properties. Coerce those into the
// arrays the UI expects so a rendering `.map` never blows up.
function toArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value === undefined || value === null) return [];
  return [value as T];
}

// Strict mode keeps the tool input schema-valid, but it can't stop Haiku from
// writing its own tool-call markup *inside* a string: e.g. improvedAnswer
// ending in `…pelottavaa.</improvedAnswer>\n<parameter name="tips">["…"]`.
// Neither speech transcripts nor feedback ever contain tags, so the first
// tag-like token marks where a field's real content ends.
const LEAKED_MARKUP = /<\/?[A-Za-z][\w:-]*(?:\s[^<>]*)?>/;
const LEAKED_PARAMETER = /<parameter name="(\w+)">([\s\S]*?)(?=<\/?parameter\b|<\/?invoke\b|$)/g;

/** Splits a string at leaked markup: the clean text, and the leaked tail. */
function splitLeak(value: string): [string, string] {
  const match = LEAKED_MARKUP.exec(value);
  if (!match) return [value, ""];
  return [value.slice(0, match.index).trim(), value.slice(match.index)];
}

/** Recovers `<parameter name="x">value` segments from a leaked tail. */
function leakedParameters(tail: string): Record<string, unknown> {
  const found: Record<string, unknown> = {};
  for (const [, name, text] of tail.matchAll(LEAKED_PARAMETER)) {
    const trimmed = text.trim();
    try {
      found[name] = JSON.parse(trimmed);
    } catch {
      found[name] = splitLeak(trimmed)[0];
    }
  }
  return found;
}

function isEmpty(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && !value.trim()) ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** Strips leaked markup from every string, collecting what leaked. */
function stripLeaks(value: unknown, leaked: Record<string, unknown>): unknown {
  if (typeof value === "string") {
    const [clean, tail] = splitLeak(value);
    if (tail) {
      for (const [name, v] of Object.entries(leakedParameters(tail))) {
        if (!(name in leaked)) leaked[name] = v;
      }
    }
    return clean;
  }
  if (Array.isArray(value)) {
    return value.map((v) => stripLeaks(v, leaked)).filter((v) => !isEmpty(v));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, stripLeaks(v, leaked)]),
    );
  }
  return value;
}

function normalizeFeedback(input: unknown): Record<string, unknown> {
  const leaked: Record<string, unknown> = {};
  const raw = stripLeaks(input ?? {}, leaked) as Record<string, unknown>;
  // A field the model "wrote" inside another string is used only when the
  // real one came back empty, and only for the free-text fields.
  for (const field of ["overall", "polishedText", "improvedAnswer", "strengths", "tips"]) {
    if (isEmpty(raw[field]) && !isEmpty(leaked[field])) {
      raw[field] = stripLeaks(leaked[field], {});
    }
  }
  if (Object.keys(leaked).length > 0) {
    console.warn("evaluate: stripped leaked tool markup", Object.keys(leaked));
  }
  return {
    ...raw,
    strengths: toArray<string>(raw.strengths).filter((s) => typeof s === "string"),
    corrections: toArray<Record<string, unknown>>(raw.corrections),
    tips: toArray<string>(raw.tips).filter((s) => typeof s === "string"),
    polishedText: typeof raw.polishedText === "string" ? raw.polishedText : "",
    improvedAnswer: typeof raw.improvedAnswer === "string" ? raw.improvedAnswer : "",
  };
}
