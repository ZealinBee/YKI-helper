// Mistake classification for the statistics page. New corrections carry a
// `type` chosen by the evaluator (/api/evaluate). Corrections saved before that
// field existed are classified here from their Finnish explanation, using the
// grammar terms the evaluator reliably writes ("partitiivi", "aikamuoto",
// "sanajärjestys", …). The keyword fallback is approximate by design.

import type { Correction, MistakeType } from "./speaking-tasks";

export const MISTAKE_TYPES = [
  "case",
  "verb",
  "word_form",
  "agreement",
  "word_order",
  "word_choice",
  "structure",
  "other",
] as const satisfies readonly MistakeType[];

/** English name, the Finnish grammar term, and a one-line description. */
export const MISTAKE_INFO: Record<MistakeType, { en: string; fi: string; description: string }> = {
  case: {
    en: "Noun cases",
    fi: "Sijamuodot",
    description: "Partitive, genitive, local cases and object case.",
  },
  verb: {
    en: "Verb forms",
    fi: "Verbit",
    description: "Tense, person, mood, passive, negation and infinitives.",
  },
  word_form: {
    en: "Word forms",
    fi: "Taivutus",
    description: "Consonant gradation, word stems, plurals and possessive suffixes.",
  },
  agreement: {
    en: "Agreement",
    fi: "Kongruenssi",
    description: "Subject and verb, or adjective and noun, that don't match.",
  },
  word_order: {
    en: "Word order",
    fi: "Sanajärjestys",
    description: "Words in an unnatural order.",
  },
  word_choice: {
    en: "Word choice",
    fi: "Sanavalinta",
    description: "A wrong or unnatural word or expression.",
  },
  structure: {
    en: "Sentence structure",
    fi: "Lauserakenne",
    description: "Missing or extra words, conjunctions and clauses.",
  },
  other: {
    en: "Other",
    fi: "Muu",
    description: "Mistakes that don't fit the other groups.",
  },
};

// Checked in order: the first group with a matching stem wins, so the most
// specific terms come first (e.g. "sanajärjestys" before the generic "sana").
const KEYWORDS: [MistakeType, RegExp][] = [
  ["word_order", /sanajärjesty|järjesty/],
  ["agreement", /kongruen|yksikkö.*monikko|monikko.*yksikkö|sopia yhteen|täsmä/],
  [
    "case",
    /sijamuo|\bsija|partitiiv|genetiiv|nominatiiv|akkusatiiv|inessiiv|elatiiv|illatiiv|adessiiv|ablatiiv|allatiiv|essiiv|translatiiv|abessiiv|komitatiiv|instruktiiv|objekti|paikallissij|rektio/,
  ],
  [
    "verb",
    /verbi|aikamuo|imperfekt|perfekt|preesens|preteriti|konditionaal|imperatiiv|passiiv|infinitiiv|persoonamuo|kieltomuo|kieltoverbi|partisiip|modus/,
  ],
  ["word_form", /astevaihtel|vartalo|taivu|possessiivisuff|omistusliit|monikon|monikko|pääte/],
  [
    "word_choice",
    /sanavalin|parempi sana|sopivampi|luontevampi|luonteva sana|tarkoittaa|merkitsee|merkitys|ilmau|sanonta|fraasi|väärä sana|sana ei sovi|sanasto/,
  ],
  ["structure", /rakenne|rakentee|lauseen|sivulause|konjunktio|puuttuu|ylimääräi|lisää sana/],
];

function isMistakeType(value: unknown): value is MistakeType {
  return typeof value === "string" && (MISTAKE_TYPES as readonly string[]).includes(value);
}

/** The correction's mistake type, and whether the evaluator set it (vs. guessed). */
export function classifyCorrection(c: Correction): { type: MistakeType; fromModel: boolean } {
  if (isMistakeType(c.type)) return { type: c.type, fromModel: true };
  const text = `${c.explanation ?? ""}`.toLowerCase();
  for (const [type, re] of KEYWORDS) {
    if (re.test(text)) return { type, fromModel: false };
  }
  return { type: "other", fromModel: false };
}
