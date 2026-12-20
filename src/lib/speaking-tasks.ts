// YKI keskitaso (intermediate, levels 3–4 / B1–B2) speaking-practice task bank.
//
// The tasks mirror the real puhumisen osakoe of the Yleinen kielitutkinto. The
// exam uses four recurring task types, all performed alone in a language studio:
//   - Kerronta   (monologue: tell about a topic)
//   - Mielipide  (give and justify an opinion on a topic)
//   - Tilanne    (react quickly in a short everyday situation)
//   - Puhelu     (a simulated phone call / dialogue)
//
// Sources: the authentic example prompts published by the Jyväskylä yliopisto
// YKI team (ykitesti.solki.jyu.fi) and published YKI practice materials
// (osaansuomea.fi, Yle YKI-treenit). The verbatim official/published prompts are
// kept intact; the rest follow the same task types and the exam's official topic
// domains (arki, vapaa-aika, harrastukset, opiskelu, työ, terveys, asuminen,
// matkustaminen, asiointi ja palvelut, perhe, ruoka, ympäristö, media, raha).
// Prep and speaking times follow the exam's own timings where the official
// example gives them; the rest use the exam's typical values per task type.

import type { Locale } from "@/i18n/config";

export type TaskCategory = "kerronta" | "mielipide" | "tilanne" | "puhelu";

export interface SpeakingTask {
  id: string;
  category: TaskCategory;
  /** Short human title shown in the topic picker. */
  title: string;
  /** The full task instruction, in Finnish, as it would appear in the exam. */
  prompt: string;
  /** Optional guiding questions to help the learner structure the answer. */
  hints?: string[];
  /** Seconds the exam gives to prepare (thinking time). */
  prepSeconds: number;
  /** Seconds the exam gives to speak. */
  speakSeconds: number;
}

// --- AI evaluation result (shared with /api/evaluate and the speaking UI) ---

/**
 * What kind of mistake a correction fixes. Set by the evaluator since the
 * statistics page was added; older saved corrections don't have it and are
 * classified from their explanation instead (see src/lib/mistakes.ts).
 */
export type MistakeType =
  | "case"
  | "verb"
  | "word_form"
  | "agreement"
  | "word_order"
  | "word_choice"
  | "structure"
  | "other";

export interface Correction {
  /** What the learner said (verbatim fragment). */
  original: string;
  /** A corrected, natural version. */
  corrected: string;
  /** A short, clear explanation of the fix, in simple Finnish. */
  explanation: string;
  /** Kind of mistake. Missing on sessions rated before it was added. */
  type?: MistakeType;
}

/** Per-skill sub-scores on the YKI 1–6 scale. */
export interface Criteria {
  /** Sujuvuus: flow, pace, hesitation, length of answer. */
  fluency: number;
  /** Sanasto: range and precision of vocabulary. */
  vocabulary: number;
  /** Kielioppi: grammatical accuracy. */
  grammar: number;
  /** Tehtävänanto: how fully and relevantly the task was answered. */
  task: number;
}

export interface Feedback {
  /** YKI proficiency level 1–6. Keskitaso targets 3–4. */
  level: number;
  /** Short label for the level, e.g. "Keskitaso (taso 3)". */
  levelLabel: string;
  /** An encouraging overall summary, in Finnish. */
  overall: string;
  /** What the learner did well. */
  strengths: string[];
  /** Concrete language corrections drawn from the answer. */
  corrections: Correction[];
  /**
   * The learner's OWN answer, lightly polished: same content, style and
   * structure, with only grammar mistakes fixed and the language raised to a
   * solid YKI level 4. No new ideas, no change of voice.
   */
  polishedText: string;
  /** A model answer at keskitaso level the learner can learn from. */
  improvedAnswer: string;
  /** A few actionable tips for next time. */
  tips: string[];
  /** Sub-scores per skill. Missing on sessions rated before it was added. */
  criteria?: Criteria;
  /**
   * Language of levelLabel, overall, strengths, tips and the correction
   * explanations (an interface locale, e.g. "ru"). Missing means Finnish, as
   * on every session rated before explanations followed the interface
   * language. The Finnish answer texts are always Finnish.
   */
  feedbackLanguage?: Locale;
}

export const CATEGORY_ORDER: TaskCategory[] = [
  "kerronta",
  "mielipide",
  "tilanne",
  "puhelu",
];

/** English name and one-line description of each task type, for UI chrome. */
export const CATEGORY_INFO: Record<
  TaskCategory,
  { en: string; description: string }
> = {
  kerronta: {
    en: "Narration",
    description: "Talk about a topic on your own.",
  },
  mielipide: {
    en: "Opinion",
    description: "Give your opinion on a topic and justify it.",
  },
  tilanne: {
    en: "Situation",
    description: "React quickly to a short everyday situation.",
  },
  puhelu: {
    en: "Phone call",
    description: "Handle an errand or answer questions in a simulated call.",
  },
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  kerronta: "Kerronta",
  mielipide: "Mielipide",
  tilanne: "Tilanne",
  puhelu: "Puhelu",
};

export const CATEGORY_DESCRIPTIONS: Record<TaskCategory, string> = {
  kerronta: "Kerro jostakin aiheesta yhtäjaksoisesti.",
  mielipide: "Kerro mielipiteesi ja perustele se.",
  tilanne: "Reagoi nopeasti lyhyeen arkitilanteeseen.",
  puhelu: "Hoida asia simuloidussa puhelinkeskustelussa.",
};

export const SPEAKING_TASKS: SpeakingTask[] = [
  // --- Kerronta (monologue) ---
  {
    id: "kerronta-tarkea-ihminen",
    category: "kerronta",
    title: "Tärkeä ihminen",
    prompt: "Kerro, kuka on sinulle tärkeä ihminen ja miksi hän on tärkeä.",
    hints: [
      "Kuka hän on ja millainen hän on?",
      "Kuinka kauan hän on ollut sinulle tärkeä?",
      "Mitä teette yhdessä?",
      "Mikä on parasta tässä ihmisessä ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-harrastus",
    category: "kerronta",
    title: "Harrastus",
    prompt:
      "Kerro harrastuksestasi tai jostakin asiasta, jota teet mielelläsi vapaa-ajalla.",
    hints: [
      "Mitä harrastat ja kuinka usein?",
      "Miten aloitit tämän harrastuksen?",
      "Mikä siinä on mukavinta?",
      "Suosittelisitko sitä muille?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-matka",
    category: "kerronta",
    title: "Mieleenpainuva matka",
    prompt: "Kerro matkasta, joka jäi hyvin mieleesi.",
    hints: [
      "Minne matkustit ja kenen kanssa?",
      "Milloin matka oli?",
      "Mitä teitte matkalla?",
      "Miksi matka jäi mieleesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-koti",
    category: "kerronta",
    title: "Koti ja asuinpaikka",
    prompt: "Kerro kodistasi ja asuinalueestasi.",
    hints: [
      "Millainen koti sinulla on?",
      "Millainen alue on, jossa asut?",
      "Mitä palveluja lähellä on?",
      "Viihdytkö siellä ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-tyopaiva",
    category: "kerronta",
    title: "Tavallinen päivä",
    prompt: "Kerro tavallisesta työ- tai opiskelupäivästäsi.",
    hints: [
      "Mihin aikaan päiväsi alkaa?",
      "Mitä teet päivän aikana?",
      "Kenen kanssa olet tekemisissä?",
      "Millainen on hyvä päivä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ruoka",
    category: "kerronta",
    title: "Lempiruoka",
    prompt:
      "Kerro ruoasta, josta pidät. Se voi olla kotimaasi ruokaa tai suomalaista ruokaa.",
    hints: [
      "Mikä ruoka on ja miltä se maistuu?",
      "Milloin syöt sitä?",
      "Osaatko tehdä sitä itse?",
      "Kuka opetti sinut tekemään sitä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-juhla",
    category: "kerronta",
    title: "Juhla",
    prompt:
      "Kerro jostakin juhlasta tai juhlapäivästä, jota vietät mielelläsi.",
    hints: [
      "Mikä juhla on ja milloin sitä vietetään?",
      "Kenen kanssa juhlit?",
      "Mitä perinteitä juhlaan kuuluu?",
      "Miksi pidät tästä juhlasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ystava",
    category: "kerronta",
    title: "Paras ystävä",
    prompt: "Kerro parhaasta ystävästäsi.",
    hints: [
      "Kuka hän on ja miten tutustuitte?",
      "Millainen hän on luonteeltaan?",
      "Mitä teette yhdessä?",
      "Miksi hän on sinulle tärkeä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kesa",
    category: "kerronta",
    title: "Kesä",
    prompt: "Kerro, mitä teet yleensä kesällä.",
    hints: [
      "Missä vietät kesää?",
      "Mitä teet lomalla?",
      "Kenen kanssa olet?",
      "Mikä on kesässä parasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-suomen-kieli",
    category: "kerronta",
    title: "Suomen opiskelu",
    prompt: "Kerro, miten opit suomea ja mikä siinä on helppoa tai vaikeaa.",
    hints: [
      "Kuinka kauan olet opiskellut suomea?",
      "Miten opit parhaiten?",
      "Mikä on ollut vaikeaa?",
      "Miksi opiskelet suomea?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-elokuva-kirja",
    category: "kerronta",
    title: "Elokuva tai kirja",
    prompt: "Kerro elokuvasta tai kirjasta, josta pidit.",
    hints: [
      "Mikä elokuva tai kirja se on?",
      "Mistä se kertoo?",
      "Miksi pidit siitä?",
      "Suosittelisitko sitä muille?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-viikonloppu",
    category: "kerronta",
    title: "Viikonloppu",
    prompt: "Kerro, mitä teet tavallisena viikonloppuna.",
    hints: [
      "Miten viikonloppusi yleensä alkaa?",
      "Mitä teet lauantaina ja sunnuntaina?",
      "Lepäätkö vai teetkö paljon asioita?",
      "Millainen olisi täydellinen viikonloppu?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-lemmikki",
    category: "kerronta",
    title: "Lemmikkieläin",
    prompt:
      "Kerro lemmikkieläimestä — omastasi tai sellaisesta, jonka haluaisit.",
    hints: [
      "Mikä eläin se on tai olisi?",
      "Miksi pidät siitä?",
      "Kuka huolehtii siitä?",
      "Mitä hyvää lemmikeistä on?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-tulevaisuus",
    category: "kerronta",
    title: "Tulevaisuuden suunnitelmat",
    prompt: "Kerro suunnitelmistasi ja haaveistasi tulevaisuutta varten.",
    hints: [
      "Mitä haluat tehdä ensi vuonna?",
      "Millaisia haaveita sinulla on?",
      "Missä haluaisit asua?",
      "Miten aiot saavuttaa tavoitteesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },

  {
    id: "kerronta-lapsuusmuisto",
    category: "kerronta",
    title: "Lapsuusmuisto",
    prompt: "Kerro jostakin mukavasta muistosta lapsuudestasi.",
    hints: [
      "Kuinka vanha olit silloin?",
      "Missä olit ja keitä muita oli paikalla?",
      "Mitä tapahtui?",
      "Miksi muistat tämän asian vielä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kotimaa",
    category: "kerronta",
    title: "Kotimaani",
    prompt: "Kerro kotimaastasi ihmiselle, joka ei ole koskaan käynyt siellä.",
    hints: [
      "Missä maa sijaitsee ja millainen ilmasto siellä on?",
      "Millaisia ihmiset siellä ovat?",
      "Mitä matkailijan kannattaa nähdä siellä?",
      "Mitä kaipaat kotimaastasi eniten?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-perhe",
    category: "kerronta",
    title: "Perhe",
    prompt: "Kerro perheestäsi.",
    hints: [
      "Keitä perheeseesi kuuluu?",
      "Missä perheenjäsenesi asuvat?",
      "Mitä teette yhdessä?",
      "Kuinka usein pidätte yhteyttä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-muutto-suomeen",
    category: "kerronta",
    title: "Muutto Suomeen",
    prompt:
      "Kerro, miksi ja miten muutit Suomeen. Jos et asu Suomessa, kerro jostakin muutosta uuteen paikkaan.",
    hints: [
      "Milloin muutit ja miksi?",
      "Millaisia ensimmäiset viikot olivat?",
      "Mikä oli yllättävää tai vaikeaa?",
      "Miltä nyt tuntuu asua täällä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ensimmainen-tyopaikka",
    category: "kerronta",
    title: "Ensimmäinen työpaikka",
    prompt: "Kerro ensimmäisestä työpaikastasi.",
    hints: [
      "Millaista työtä teit ja kuinka vanha olit?",
      "Miten sait työpaikan?",
      "Mitä opit työssä?",
      "Mikä työssä oli mukavaa ja mikä vaikeaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-unelmatyo",
    category: "kerronta",
    title: "Unelmatyö",
    prompt: "Kerro, millainen olisi sinun unelmatyösi.",
    hints: [
      "Mitä tekisit työssäsi?",
      "Missä ja kenen kanssa haluaisit työskennellä?",
      "Millaista koulutusta tai taitoja tarvitsisit?",
      "Miksi juuri tämä työ kiinnostaa sinua?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-tyokaverit",
    category: "kerronta",
    title: "Työkaverit",
    prompt: "Kerro työkavereistasi tai opiskelutovereistasi.",
    hints: [
      "Kuinka monen ihmisen kanssa työskentelet tai opiskelet?",
      "Millaisia he ovat?",
      "Mistä puhutte tauoilla?",
      "Tapaatteko myös vapaa-ajalla?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kouluaika",
    category: "kerronta",
    title: "Kouluaika",
    prompt: "Kerro kouluajastasi kotimaassasi.",
    hints: [
      "Millainen koulusi oli?",
      "Mitkä olivat lempiaineitasi?",
      "Millainen tavallinen koulupäivä oli?",
      "Mitä muistat kouluajasta parhaiten?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-hyva-opettaja",
    category: "kerronta",
    title: "Hyvä opettaja",
    prompt: "Kerro opettajasta, joka on jäänyt mieleesi.",
    hints: [
      "Missä hän opetti sinua ja mitä ainetta?",
      "Millainen hän oli?",
      "Miksi hän oli hyvä opettaja?",
      "Mitä opit häneltä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-terveelliset-elamantavat",
    category: "kerronta",
    title: "Terveelliset elämäntavat",
    prompt: "Kerro, miten huolehdit terveydestäsi.",
    hints: [
      "Mitä syöt tavallisesti?",
      "Kuinka paljon liikut ja nukut?",
      "Miten rentoudut, kun sinulla on stressiä?",
      "Mitä haluaisit muuttaa elämäntavoissasi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-sairastuminen",
    category: "kerronta",
    title: "Sairastuminen",
    prompt: "Kerro jostakin kerrasta, kun olit sairaana tai loukkaannuit.",
    hints: [
      "Mitä tapahtui ja milloin?",
      "Miltä sinusta tuntui?",
      "Kävitkö lääkärissä? Mitä lääkäri sanoi?",
      "Kuinka kauan paraneminen kesti?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-liikunta",
    category: "kerronta",
    title: "Liikuntatottumukset",
    prompt: "Kerro, miten ja kuinka paljon liikut.",
    hints: [
      "Mitä liikuntalajeja harrastat tai olet harrastanut?",
      "Liikutko yksin vai yhdessä muiden kanssa?",
      "Miten liikut talvella ja kesällä?",
      "Miksi liikunta on tai ei ole sinulle tärkeää?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-virastossa",
    category: "kerronta",
    title: "Asiointi virastossa",
    prompt:
      "Kerro jostakin kerrasta, kun hoidit asioita virastossa, esimerkiksi Kelassa tai verotoimistossa.",
    hints: [
      "Mitä asiaa olit hoitamassa?",
      "Hoiditko asian paikan päällä, puhelimessa vai netissä?",
      "Saitko apua helposti?",
      "Mikä asioinnissa oli helppoa ja mikä vaikeaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-lempikauppa",
    category: "kerronta",
    title: "Lempikauppa",
    prompt: "Kerro kaupasta tai liikkeestä, jossa käyt mielelläsi.",
    hints: [
      "Mikä kauppa se on ja missä se on?",
      "Mitä ostat sieltä?",
      "Kuinka usein käyt siellä?",
      "Miksi pidät juuri tästä kaupasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-iso-hankinta",
    category: "kerronta",
    title: "Iso hankinta",
    prompt:
      "Kerro jostakin isosta ostoksesta, jonka olet tehnyt, esimerkiksi auton, puhelimen tai huonekalun ostamisesta.",
    hints: [
      "Mitä ostit ja miksi tarvitsit sitä?",
      "Miten valitsit tuotteen?",
      "Säästitkö rahaa ostosta varten?",
      "Oletko ollut tyytyväinen ostokseesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-suomalainen-ruoka",
    category: "kerronta",
    title: "Suomalainen ruoka",
    prompt:
      "Kerro, mitä suomalaisia ruokia olet maistanut ja miltä ne ovat maistuneet.",
    hints: [
      "Mitä suomalaisia ruokia tunnet?",
      "Mikä niistä on mielestäsi paras?",
      "Onko jokin ruoka ollut outo tai yllättävä?",
      "Miten suomalainen ruoka eroaa kotimaasi ruoasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ravintola",
    category: "kerronta",
    title: "Ravintolakäynti",
    prompt: "Kerro jostakin mukavasta ravintolakäynnistä.",
    hints: [
      "Missä ravintolassa kävit ja kenen kanssa?",
      "Mikä oli tilaisuus?",
      "Mitä söitte ja joitte?",
      "Millaisia palvelu ja tunnelma olivat?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ruoanlaitto",
    category: "kerronta",
    title: "Ruoanlaitto",
    prompt: "Kerro, miten laitat ruokaa arkena.",
    hints: [
      "Kuka teidän kodissanne laittaa ruokaa?",
      "Mitä ruokia teet usein?",
      "Mistä saat ideoita ja reseptejä?",
      "Laitatko mielelläsi ruokaa? Miksi tai miksi et?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-luonto",
    category: "kerronta",
    title: "Luonto",
    prompt: "Kerro paikasta luonnossa, jossa viihdyt.",
    hints: [
      "Missä paikka on?",
      "Miltä siellä näyttää?",
      "Mitä teet siellä?",
      "Miksi tämä paikka on sinulle tärkeä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-ymparisto",
    category: "kerronta",
    title: "Ympäristön hyväksi",
    prompt: "Kerro, mitä teet arjessasi ympäristön hyväksi.",
    hints: [
      "Miten lajittelet ja kierrätät jätteitä?",
      "Miten liikut paikasta toiseen?",
      "Kiinnitätkö huomiota siihen, mitä ostat?",
      "Mitä voisit vielä tehdä paremmin?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-vuodenaika",
    category: "kerronta",
    title: "Lempivuodenaika",
    prompt: "Kerro, mikä on lempivuodenaikasi ja miksi.",
    hints: [
      "Millainen sää silloin on?",
      "Mitä teet mielelläsi tähän aikaan vuodesta?",
      "Miten vuodenajat eroavat Suomessa ja kotimaassasi?",
      "Mikä vuodenaika on mielestäsi vaikein?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-media",
    category: "kerronta",
    title: "Uutiset ja media",
    prompt: "Kerro, miten seuraat uutisia ja mitä mediaa käytät.",
    hints: [
      "Mistä luet tai kuuntelet uutisia?",
      "Millaiset uutiset kiinnostavat sinua?",
      "Seuraatko suomalaista mediaa vai kotimaasi mediaa?",
      "Kuinka paljon aikaa käytät mediaan päivässä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-musiikki",
    category: "kerronta",
    title: "Musiikki",
    prompt:
      "Kerro, millaista musiikkia kuuntelet ja mitä musiikki merkitsee sinulle.",
    hints: [
      "Kuka on lempiartistisi tai mikä on lempiyhtyeesi?",
      "Milloin ja missä kuuntelet musiikkia?",
      "Soitatko tai laulatko itse?",
      "Oletko käynyt konsertissa?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kulttuuritapahtuma",
    category: "kerronta",
    title: "Kulttuuritapahtuma",
    prompt:
      "Kerro jostakin tapahtumasta, jossa olet käynyt, esimerkiksi konsertista, teatteriesityksestä tai festivaalista.",
    hints: [
      "Missä ja milloin tapahtuma oli?",
      "Kenen kanssa menit sinne?",
      "Mitä siellä tapahtui?",
      "Mitä pidit tapahtumasta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-suomalainen-juhlapyha",
    category: "kerronta",
    title: "Suomalainen juhlapyhä",
    prompt:
      "Kerro jostakin suomalaisesta juhlapyhästä, esimerkiksi joulusta, vapusta tai juhannuksesta.",
    hints: [
      "Milloin juhlaa vietetään?",
      "Mitä perinteitä siihen kuuluu?",
      "Miten olet itse viettänyt tätä juhlaa?",
      "Onko kotimaassasi samanlaista juhlaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-haat",
    category: "kerronta",
    title: "Häät",
    prompt:
      "Kerro häistä, joissa olet ollut, tai siitä, millaisia häät ovat kotimaassasi.",
    hints: [
      "Kenen häät olivat ja missä ne pidettiin?",
      "Keitä häissä oli mukana?",
      "Mitä häissä syötiin ja tehtiin?",
      "Mitä perinteitä häihin kuuluu kotimaassasi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-unelmamatka",
    category: "kerronta",
    title: "Unelmamatka",
    prompt: "Kerro matkasta, jonka haluaisit joskus tehdä.",
    hints: [
      "Minne haluaisit matkustaa?",
      "Kenen kanssa lähtisit?",
      "Mitä tekisit ja näkisit siellä?",
      "Miksi juuri tämä paikka kiinnostaa sinua?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kulkuvalineet",
    category: "kerronta",
    title: "Kulkuvälineet",
    prompt: "Kerro, miten liikut paikasta toiseen arjessasi.",
    hints: [
      "Miten kuljet töihin tai kouluun?",
      "Kuinka kauan matka kestää?",
      "Käytätkö julkista liikennettä, autoa vai polkupyörää?",
      "Mikä liikkumisessa on helppoa ja mikä hankalaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-unelmakoti",
    category: "kerronta",
    title: "Unelmakoti",
    prompt: "Kerro, millaisessa kodissa haluaisit asua tulevaisuudessa.",
    hints: [
      "Olisiko se kerrostalo, rivitalo vai omakotitalo?",
      "Missä se sijaitsisi?",
      "Millaisia huoneita siinä olisi?",
      "Mikä kodissa on sinulle tärkeintä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-kotityot",
    category: "kerronta",
    title: "Kotityöt",
    prompt: "Kerro, miten hoidat kotityöt kotonasi.",
    hints: [
      "Mitä kotitöitä teet joka viikko?",
      "Kuka muu kotonasi tekee kotitöitä?",
      "Mikä kotityö on mielestäsi mukavin ja mikä ikävin?",
      "Miten kotityöt tehtiin lapsuudenkodissasi?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-teknologia",
    category: "kerronta",
    title: "Puhelin ja tietokone",
    prompt: "Kerro, mihin käytät puhelinta ja tietokonetta arjessasi.",
    hints: [
      "Mitä sovelluksia käytät eniten?",
      "Kuinka paljon aikaa vietät ruudun ääressä?",
      "Miten teknologia helpottaa elämääsi?",
      "Voisitko elää ilman puhelinta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-mieluisa-paikka",
    category: "kerronta",
    title: "Mieluisa paikka",
    prompt:
      "Kerro paikasta kotikaupungissasi, jossa käyt mielelläsi, esimerkiksi kahvilasta, kirjastosta tai puistosta.",
    hints: [
      "Mikä paikka se on ja missä se on?",
      "Kuinka usein käyt siellä?",
      "Mitä teet siellä?",
      "Miksi pidät siitä?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-uusi-taito",
    category: "kerronta",
    title: "Uuden taidon oppiminen",
    prompt: "Kerro jostakin taidosta, jonka olet oppinut aikuisena.",
    hints: [
      "Mikä taito se on?",
      "Miksi halusit oppia sen?",
      "Miten opettelit sitä?",
      "Mikä oli vaikeinta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-vaikea-tilanne",
    category: "kerronta",
    title: "Vaikea tilanne",
    prompt:
      "Kerro jostakin vaikeasta tilanteesta ja siitä, miten selvisit siitä.",
    hints: [
      "Mitä tapahtui?",
      "Miltä sinusta tuntui silloin?",
      "Kuka auttoi sinua?",
      "Mitä opit tilanteesta?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-lahja",
    category: "kerronta",
    title: "Mieleenpainuva lahja",
    prompt:
      "Kerro lahjasta, joka on jäänyt mieleesi. Se voi olla lahja, jonka sait tai jonka annoit.",
    hints: [
      "Mikä lahja oli ja keneltä sait sen tai kenelle annoit sen?",
      "Mikä oli tilaisuus?",
      "Miksi lahja oli erityinen?",
      "Millainen on mielestäsi hyvä lahja?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },
  {
    id: "kerronta-suomalaiset-tavat",
    category: "kerronta",
    title: "Suomalaiset tavat",
    prompt:
      "Kerro, mitä suomalaisia tapoja olet huomannut ja miten ne eroavat kotimaasi tavoista.",
    hints: [
      "Miten suomalaiset tervehtivät ja käyttäytyvät?",
      "Mikä suomalaisissa tavoissa on yllättänyt sinut?",
      "Mistä tavoista pidät?",
      "Mitä tapoja olet itse omaksunut?",
    ],
    prepSeconds: 60,
    speakSeconds: 90,
  },

  // --- Mielipide (opinion) ---
  {
    id: "mielipide-rahankaytto",
    category: "mielipide",
    title: "Perheen rahankäyttö",
    prompt:
      "Kerro mielipiteesi perheen rahankäytöstä. Kerro esimerkiksi: Mihin perheen rahat menevät? Kuka päättää perheessä, mihin rahaa käytetään?",
    hints: [
      "Mihin rahaa yleensä kuluu eniten?",
      "Kuka tekee ostopäätökset?",
      "Kannattaako rahaa säästää ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-laakkeet",
    category: "mielipide",
    title: "Lääkkeiden käyttö",
    prompt:
      "Kerro mielipiteesi lääkkeiden mainonnasta ja käytöstä. Käyttävätkö ihmiset mielestäsi liikaa lääkkeitä?",
    hints: [
      "Milloin lääkkeitä kannattaa käyttää?",
      "Näkyykö lääkemainoksia liikaa?",
      "Mitä muita keinoja terveyden hoitoon on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-somen-kaytto",
    category: "mielipide",
    title: "Sosiaalinen media",
    prompt:
      "Kerro mielipiteesi sosiaalisesta mediasta. Onko siitä enemmän hyötyä vai haittaa?",
    hints: [
      "Mihin itse käytät sosiaalista mediaa?",
      "Mitä hyviä puolia siinä on?",
      "Mitä ongelmia siitä voi tulla?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-etatyo",
    category: "mielipide",
    title: "Etätyö",
    prompt:
      "Kerro mielipiteesi etätyöstä. Onko parempi tehdä työtä kotona vai työpaikalla?",
    hints: [
      "Mitä hyötyä etätyöstä on?",
      "Mitä haittoja siinä voi olla?",
      "Kumman itse valitsisit ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-avio-avoliitto",
    category: "mielipide",
    title: "Avioliitto vai avoliitto",
    prompt:
      "Kerro mielipiteesi parisuhteesta. Jos saat valita, kumman valitset: avioliiton vai avoliiton? Perustele.",
    hints: [
      "Mitä eroa niillä on?",
      "Mitä hyvää ja huonoa kummassakin on?",
      "Mikä on sinulle tärkeää parisuhteessa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-julkinen-liikenne",
    category: "mielipide",
    title: "Julkinen liikenne",
    prompt:
      "Kerro mielipiteesi julkisesta liikenteestä. Pitäisikö bussien ja junien olla ilmaisia? Perustele.",
    hints: [
      "Käytätkö itse julkista liikennettä?",
      "Mitä hyötyä siitä olisi, jos se olisi ilmaista?",
      "Kuka maksaisi kustannukset?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kannykka-koulussa",
    category: "mielipide",
    title: "Kännykkä koulussa",
    prompt:
      "Kerro mielipiteesi: saako lasten käyttää kännykkää koulussa? Perustele.",
    hints: [
      "Mitä hyötyä kännykästä voi olla koulussa?",
      "Mitä haittoja siitä on?",
      "Pitäisikö olla sääntöjä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-liikunta",
    category: "mielipide",
    title: "Liikunta",
    prompt:
      "Kerro mielipiteesi liikunnasta. Liikkuvatko ihmiset mielestäsi tarpeeksi?",
    hints: [
      "Kuinka tärkeää liikunta on?",
      "Miksi kaikki eivät liiku?",
      "Miten ihmisiä voisi kannustaa liikkumaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kierratys",
    category: "mielipide",
    title: "Ympäristö ja kierrätys",
    prompt:
      "Kerro mielipiteesi ympäristöstä. Onko kierrätys tärkeää? Mitä sinä teet ympäristön hyväksi?",
    hints: [
      "Kierrätätkö itse ja miten?",
      "Mitä muuta voi tehdä ympäristön hyväksi?",
      "Kenen vastuulla ympäristön suojelu on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tv",
    category: "mielipide",
    title: "Television katselu",
    prompt:
      "Kerro mielipiteesi televisiosta. Katsotaanko televisiota nykyään liikaa? Perustele.",
    hints: [
      "Kuinka paljon itse katsot televisiota?",
      "Millaisia ohjelmia pidät hyvinä?",
      "Onko television katselusta haittaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-liharuoka",
    category: "mielipide",
    title: "Liha ja ruokavalio",
    prompt:
      "Kerro mielipiteesi ruokavaliosta. Pitäisikö ihmisten syödä vähemmän lihaa? Perustele.",
    hints: [
      "Onko lihan syöminen tärkeää?",
      "Mitä hyötyä kasvisruoasta on?",
      "Miten itse syöt?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-opiskelu-ulkomailla",
    category: "mielipide",
    title: "Opiskelu ulkomailla",
    prompt:
      "Kerro mielipiteesi: kannattaako nuorten lähteä opiskelemaan ulkomaille? Perustele.",
    hints: [
      "Mitä hyötyä ulkomailla opiskelusta on?",
      "Mitä vaikeuksia siihen voi liittyä?",
      "Lähtisitkö itse?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-nettiostokset",
    category: "mielipide",
    title: "Ostokset netissä",
    prompt:
      "Kerro mielipiteesi: onko parempi tehdä ostokset netissä vai kaupassa? Perustele.",
    hints: [
      "Mitä hyvää nettiostoksissa on?",
      "Mitä hyvää kaupassa käymisessä on?",
      "Miten itse teet ostoksesi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kaupunki-maaseutu",
    category: "mielipide",
    title: "Kaupunki vai maaseutu",
    prompt:
      "Kerro mielipiteesi asumisesta. Onko parempi asua kaupungissa vai maaseudulla? Perustele.",
    hints: [
      "Missä itse asut ja miksi?",
      "Mitä hyvää kaupungissa asumisessa on?",
      "Mitä hyvää maaseudulla asumisessa on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-oma-asunto",
    category: "mielipide",
    title: "Oma asunto vai vuokra-asunto",
    prompt:
      "Kerro mielipiteesi: kannattaako asunto ostaa, vai onko parempi asua vuokralla? Perustele.",
    hints: [
      "Mitä hyötyä omasta asunnosta on?",
      "Mitä hyvää vuokralla asumisessa on?",
      "Kumman itse valitsisit ja miksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-lemmikit-kerrostalossa",
    category: "mielipide",
    title: "Lemmikit kerrostalossa",
    prompt:
      "Kerro mielipiteesi: saako kerrostalossa pitää lemmikkieläimiä? Perustele.",
    hints: [
      "Mitä hyvää lemmikeistä on?",
      "Millaisia ongelmia niistä voi tulla naapureille?",
      "Millaisia sääntöjä taloyhtiössä pitäisi olla?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-naapurit",
    category: "mielipide",
    title: "Naapurit",
    prompt:
      "Kerro mielipiteesi naapureista. Onko tärkeää tuntea omat naapurit? Perustele.",
    hints: [
      "Tunnetko itse naapureitasi?",
      "Mitä hyötyä hyvistä naapurisuhteista on?",
      "Miten naapureihin voi tutustua?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kotityot",
    category: "mielipide",
    title: "Kotityöt perheessä",
    prompt:
      "Kerro mielipiteesi kotitöistä. Miten kotityöt pitäisi jakaa perheessä?",
    hints: [
      "Kuka teidän kodissanne tekee kotityöt?",
      "Pitäisikö lasten osallistua kotitöihin?",
      "Mitkä kotityöt ovat mielestäsi ikävimpiä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-taskuraha",
    category: "mielipide",
    title: "Lasten taskuraha",
    prompt:
      "Kerro mielipiteesi: pitäisikö lasten saada taskurahaa? Pitäisikö heidän tehdä kotitöitä rahaa vastaan? Perustele.",
    hints: [
      "Minkä ikäisenä lapsi voi saada omaa rahaa?",
      "Mitä lapsi oppii omasta rahasta?",
      "Mikä olisi sopiva summa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-lasten-pelaaminen",
    category: "mielipide",
    title: "Lapset ja pelit",
    prompt:
      "Kerro mielipiteesi: pelaavatko lapset nykyään liikaa tietokone- ja puhelinpelejä? Perustele.",
    hints: [
      "Mitä hyötyä peleistä voi olla?",
      "Mitä haittaa liiasta pelaamisesta on?",
      "Pitäisikö vanhempien rajoittaa peliaikaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ikaantyneiden-hoito",
    category: "mielipide",
    title: "Ikääntyneiden hoito",
    prompt:
      "Kerro mielipiteesi ikääntyneiden hoidosta. Kenen pitäisi huolehtia vanhoista ihmisistä: perheen vai yhteiskunnan? Perustele.",
    hints: [
      "Miten vanhuksista huolehditaan kotimaassasi?",
      "Mitä hyvää ja huonoa hoivakodeissa on?",
      "Miten perhe voi auttaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-vanhempainvapaa",
    category: "mielipide",
    title: "Isät ja vanhempainvapaa",
    prompt:
      "Kerro mielipiteesi: pitäisikö isien jäädä kotiin hoitamaan vauvaa yhtä pitkäksi aikaa kuin äitien? Perustele.",
    hints: [
      "Miksi isän ja lapsen yhteinen aika on tärkeää?",
      "Miten vanhempainvapaa vaikuttaa työhön?",
      "Miten asia on kotimaassasi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-paivakoti",
    category: "mielipide",
    title: "Päiväkoti vai kotihoito",
    prompt:
      "Kerro mielipiteesi: onko pienelle lapselle parempi olla päiväkodissa vai kotona vanhemman kanssa? Perustele.",
    hints: [
      "Mitä lapsi oppii päiväkodissa?",
      "Mitä hyvää kotihoidossa on?",
      "Minkä ikäisenä lapsi voi mennä päiväkotiin?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-laksyt",
    category: "mielipide",
    title: "Läksyt",
    prompt:
      "Kerro mielipiteesi läksyistä. Pitäisikö koululaisilla olla läksyjä joka päivä? Perustele.",
    hints: [
      "Mitä hyötyä läksyistä on?",
      "Onko lapsilla liian vähän vapaa-aikaa?",
      "Pitäisikö vanhempien auttaa läksyissä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ilmainen-koulutus",
    category: "mielipide",
    title: "Ilmainen koulutus",
    prompt:
      "Kerro mielipiteesi: pitäisikö yliopisto-opiskelun olla ilmaista kaikille, myös ulkomaalaisille opiskelijoille? Perustele.",
    hints: [
      "Miksi koulutus on tärkeää yhteiskunnalle?",
      "Kuka maksaa ilmaisen koulutuksen?",
      "Miten asia on kotimaassasi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-aikuisopiskelu",
    category: "mielipide",
    title: "Opiskelu aikuisena",
    prompt:
      "Kerro mielipiteesi: kannattaako aikuisena aloittaa uudet opinnot tai vaihtaa alaa? Perustele.",
    hints: [
      "Miksi aikuiset haluavat opiskella?",
      "Mitä vaikeuksia aikuisopiskelijalla voi olla?",
      "Onko koskaan liian myöhäistä opiskella?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ruotsi-koulussa",
    category: "mielipide",
    title: "Ruotsin kieli koulussa",
    prompt:
      "Kerro mielipiteesi: pitäisikö kaikkien suomalaisten koululaisten opiskella ruotsia? Perustele.",
    hints: [
      "Mitä hyötyä ruotsin kielestä on Suomessa?",
      "Pitäisikö oppilaiden saada valita itse, mitä kieliä he opiskelevat?",
      "Mitkä kielet ovat mielestäsi tärkeimpiä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kielen-oppiminen",
    category: "mielipide",
    title: "Miten kieltä opitaan",
    prompt:
      "Kerro mielipiteesi: opitaanko uusi kieli paremmin kurssilla vai arjessa ihmisten kanssa puhumalla? Perustele.",
    hints: [
      "Miten itse olet oppinut suomea?",
      "Mitä hyötyä kurssista on?",
      "Miten arjessa voi harjoitella kieltä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-suomi-tyoelamassa",
    category: "mielipide",
    title: "Suomen kieli työelämässä",
    prompt:
      "Kerro mielipiteesi: pitääkö Suomessa osata suomea, jotta voi saada töitä? Perustele.",
    hints: [
      "Millaisissa töissä suomen kieltä tarvitaan?",
      "Voiko Suomessa pärjätä englannilla?",
      "Miten työpaikat voisivat auttaa kielen oppimisessa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kansalaisuus-kielitaito",
    category: "mielipide",
    title: "Kielitaito ja kansalaisuus",
    prompt:
      "Kerro mielipiteesi: onko oikein, että Suomen kansalaisuuden saamiseksi täytyy osata suomea tai ruotsia? Perustele.",
    hints: [
      "Miksi kielitaitoa vaaditaan?",
      "Onko vaatimus joillekin ihmisille liian vaikea?",
      "Mitä muuta kansalaisuuteen pitäisi vaatia?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kotoutuminen",
    category: "mielipide",
    title: "Kotoutuminen uuteen maahan",
    prompt:
      "Kerro mielipiteesi kotoutumisesta. Mikä on tärkeintä, kun muuttaa asumaan uuteen maahan? Perustele.",
    hints: [
      "Kuinka tärkeää on oppia maan kieli?",
      "Miten työ ja ystävät auttavat kotoutumisessa?",
      "Mitä yhteiskunta voi tehdä maahanmuuttajien hyväksi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-lyhyempi-tyoviikko",
    category: "mielipide",
    title: "Neljän päivän työviikko",
    prompt:
      "Kerro mielipiteesi: pitäisikö työviikon olla lyhyempi, esimerkiksi vain neljä päivää? Perustele.",
    hints: [
      "Mitä hyötyä lyhyemmästä työviikosta olisi työntekijälle?",
      "Miten se vaikuttaisi työnantajaan?",
      "Mitä tekisit ylimääräisellä vapaapäivällä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tyo-opiskelun-ohella",
    category: "mielipide",
    title: "Työ opiskelun ohella",
    prompt:
      "Kerro mielipiteesi: kannattaako opiskelijan käydä töissä opiskelun ohella? Perustele.",
    hints: [
      "Mitä hyötyä työkokemuksesta on?",
      "Miten työ vaikuttaa opiskeluun?",
      "Riittääkö opiskelijalla raha ilman työtä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-palkka-vai-mielekas-tyo",
    category: "mielipide",
    title: "Palkka vai mielekäs työ",
    prompt:
      "Kerro mielipiteesi: onko työssä tärkeämpää hyvä palkka vai mielenkiintoinen työ? Perustele.",
    hints: [
      "Mikä on sinulle tärkeintä työssä?",
      "Voiko huonopalkkainen työ olla hyvä työ?",
      "Mitä muuta hyvään työpaikkaan kuuluu?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-elakeika",
    category: "mielipide",
    title: "Eläkeikä",
    prompt:
      "Kerro mielipiteesi eläkeiästä. Pitäisikö ihmisten jäädä eläkkeelle nykyistä aikaisemmin vai myöhemmin? Perustele.",
    hints: [
      "Minkä ikäisenä ihmiset jäävät eläkkeelle kotimaassasi?",
      "Jaksavatko kaikki tehdä töitä pitkään?",
      "Mitä eläkeläiset voivat tehdä vapaa-ajallaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-nuorten-kesatyot",
    category: "mielipide",
    title: "Nuorten kesätyöt",
    prompt:
      "Kerro mielipiteesi: pitäisikö kaikkien nuorten tehdä kesätöitä? Perustele.",
    hints: [
      "Mitä nuori oppii kesätyössä?",
      "Onko nuorten helppo saada kesätöitä?",
      "Pitäisikö kesällä mieluummin levätä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tupakointi",
    category: "mielipide",
    title: "Tupakointi",
    prompt:
      "Kerro mielipiteesi tupakoinnista. Pitäisikö tupakan myynti kieltää kokonaan? Perustele.",
    hints: [
      "Miten tupakointi vaikuttaa terveyteen?",
      "Missä tupakointi pitäisi kieltää?",
      "Auttaisiko kielto ihmisiä lopettamaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-alkoholi",
    category: "mielipide",
    title: "Alkoholin myynti",
    prompt:
      "Kerro mielipiteesi: pitäisikö kaikkia alkoholijuomia saada ostaa tavallisesta ruokakaupasta, vai pitäisikö vahvoja juomia myydä vain Alkossa? Perustele.",
    hints: [
      "Miten alkoholia myydään kotimaassasi?",
      "Mitä hyötyä tiukoista säännöistä on?",
      "Miten alkoholi vaikuttaa ihmisten terveyteen?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-uni",
    category: "mielipide",
    title: "Uni ja lepo",
    prompt:
      "Kerro mielipiteesi: nukkuvatko ihmiset nykyään liian vähän? Miksi uni on tärkeää?",
    hints: [
      "Kuinka paljon itse nukut?",
      "Mikä häiritsee ihmisten unta?",
      "Miten unta voisi parantaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-terveyspalvelut",
    category: "mielipide",
    title: "Julkinen vai yksityinen lääkäri",
    prompt:
      "Kerro mielipiteesi: onko parempi käyttää julkista terveyskeskusta vai yksityistä lääkäriasemaa? Perustele.",
    hints: [
      "Mitä hyvää julkisessa terveydenhuollossa on?",
      "Miksi jotkut menevät yksityiselle lääkärille?",
      "Pitäisikö kaikkien saada hoitoa yhtä nopeasti?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kiire-ja-stressi",
    category: "mielipide",
    title: "Kiire ja stressi",
    prompt:
      "Kerro mielipiteesi: onko nykyihmisen elämä liian kiireistä? Miten stressiä voi vähentää?",
    hints: [
      "Mikä aiheuttaa ihmisille stressiä?",
      "Miten itse rentoudut?",
      "Mitä työpaikat voisivat tehdä asialle?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ruoan-hinta",
    category: "mielipide",
    title: "Epäterveellisen ruoan hinta",
    prompt:
      "Kerro mielipiteesi: pitäisikö epäterveellisen ruoan, kuten makeisten ja limonadien, olla kalliimpaa kuin terveellisen ruoan? Perustele.",
    hints: [
      "Onko terveellinen ruoka Suomessa kallista?",
      "Ostavatko ihmiset vähemmän, jos hinta nousee?",
      "Kenen vastuulla ihmisten ruokavalio on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kouluruoka",
    category: "mielipide",
    title: "Ilmainen kouluruoka",
    prompt:
      "Kerro mielipiteesi: onko ilmainen kouluruoka hyvä asia? Perustele.",
    hints: [
      "Miksi kouluruoka on Suomessa ilmaista?",
      "Mitä hyötyä siitä on lapsille ja perheille?",
      "Miten kouluruokaa voisi parantaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kotiruoka-ravintola",
    category: "mielipide",
    title: "Kotiruoka vai ravintola",
    prompt:
      "Kerro mielipiteesi: onko parempi laittaa ruokaa itse vai syödä ravintolassa ja tilata ruokaa kotiin? Perustele.",
    hints: [
      "Kuinka usein itse laitat ruokaa?",
      "Mitä hyvää ruoan tilaamisessa on?",
      "Miten vaihtoehdot eroavat hinnaltaan ja terveellisyydeltään?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ruokahavikki",
    category: "mielipide",
    title: "Ruokahävikki",
    prompt:
      "Kerro mielipiteesi ruokahävikistä. Heitetäänkö ruokaa liikaa roskiin? Mitä asialle voisi tehdä?",
    hints: [
      "Heitätkö itse ruokaa pois?",
      "Mitä kaupat ja ravintolat voisivat tehdä?",
      "Miten ruokaa voi säästää kotona?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-luomu-lahiruoka",
    category: "mielipide",
    title: "Luomu- ja lähiruoka",
    prompt:
      "Kerro mielipiteesi: kannattaako ostaa luomu- tai lähiruokaa, vaikka se on kalliimpaa? Perustele.",
    hints: [
      "Mitä hyötyä luomuruoasta on?",
      "Miksi lähiruoka on monelle tärkeää?",
      "Ostatko itse luomu- tai lähiruokaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-oma-auto",
    category: "mielipide",
    title: "Oma auto",
    prompt: "Kerro mielipiteesi: tarvitseeko nykyään omaa autoa? Perustele.",
    hints: [
      "Mihin autoa tarvitaan arjessa?",
      "Mitä kuluja autosta on?",
      "Voiko maaseudulla pärjätä ilman autoa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-lentaminen",
    category: "mielipide",
    title: "Lentäminen ja ilmasto",
    prompt:
      "Kerro mielipiteesi: pitäisikö ihmisten lentää vähemmän ympäristön takia? Perustele.",
    hints: [
      "Kuinka usein itse lennät?",
      "Millä muilla tavoilla voi matkustaa?",
      "Pitäisikö lentolippujen olla kalliimpia?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-pyoraily",
    category: "mielipide",
    title: "Pyöräily kaupungissa",
    prompt:
      "Kerro mielipiteesi: pitäisikö kaupungeissa olla enemmän pyöräteitä ja vähemmän tilaa autoille? Perustele.",
    hints: [
      "Pyöräiletkö itse? Miksi tai miksi et?",
      "Mitä hyötyä pyöräilystä on?",
      "Onko pyöräily mahdollista myös talvella?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kulutus",
    category: "mielipide",
    title: "Vaatteet ja kulutus",
    prompt:
      "Kerro mielipiteesi: ostavatko ihmiset nykyään liikaa vaatteita ja tavaraa? Onko parempi ostaa käytettyä vai uutta? Perustele.",
    hints: [
      "Kuinka usein itse ostat uusia vaatteita?",
      "Mitä hyvää kirpputoreissa on?",
      "Miten kulutus vaikuttaa ympäristöön?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kertakayttomuovi",
    category: "mielipide",
    title: "Kertakäyttömuovi",
    prompt:
      "Kerro mielipiteesi: pitäisikö kertakäyttöiset muovituotteet, kuten muovipussit ja -mukit, kieltää? Perustele.",
    hints: [
      "Miksi muovi on ongelma ympäristölle?",
      "Mitä niiden tilalla voisi käyttää?",
      "Muuttaisiko kielto ihmisten tapoja?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-loma-kotimaassa",
    category: "mielipide",
    title: "Loma kotimaassa vai ulkomailla",
    prompt:
      "Kerro mielipiteesi: onko parempi viettää loma kotimaassa vai matkustaa ulkomaille? Perustele.",
    hints: [
      "Missä vietit edellisen lomasi?",
      "Mitä nähtävää Suomessa on?",
      "Mitä hyvää ulkomaanmatkoissa on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kateinen",
    category: "mielipide",
    title: "Käteinen raha",
    prompt:
      "Kerro mielipiteesi: tarvitaanko käteistä rahaa vielä, vai voiko kaiken maksaa kortilla tai puhelimella? Perustele.",
    hints: [
      "Miten itse maksat ostoksesi?",
      "Kenelle käteinen on vielä tärkeää?",
      "Mitä riskejä korttimaksuissa voi olla?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-saastaminen",
    category: "mielipide",
    title: "Säästäminen vai nauttiminen",
    prompt:
      "Kerro mielipiteesi: onko tärkeämpää säästää rahaa tulevaisuutta varten vai nauttia elämästä nyt? Perustele.",
    hints: [
      "Säästätkö itse rahaa? Mihin?",
      "Mihin rahaa kannattaa käyttää?",
      "Mitä tapahtuu, jos ei säästä ollenkaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-aukioloajat",
    category: "mielipide",
    title: "Kauppojen aukioloajat",
    prompt:
      "Kerro mielipiteesi: pitäisikö kauppojen olla auki joka päivä ja myöhään illalla? Perustele.",
    hints: [
      "Milloin itse käyt yleensä kaupassa?",
      "Kenelle pitkistä aukioloajoista on hyötyä?",
      "Miten ne vaikuttavat kaupan työntekijöihin?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-asiointi-verkossa",
    category: "mielipide",
    title: "Asiointi verkossa",
    prompt:
      "Kerro mielipiteesi: onko hyvä, että pankki- ja virastoasiat hoidetaan nykyään yhä useammin netissä? Perustele.",
    hints: [
      "Mitä asioita itse hoidat netissä?",
      "Kenelle verkkoasiointi voi olla vaikeaa?",
      "Pitäisikö palvelua saada aina myös kasvokkain?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-mainonta",
    category: "mielipide",
    title: "Mainonta",
    prompt:
      "Kerro mielipiteesi mainonnasta. Onko mainoksia nykyään liikaa? Vaikuttavatko ne sinuun?",
    hints: [
      "Missä näet eniten mainoksia?",
      "Mitä hyötyä mainoksista voi olla?",
      "Pitäisikö lapsille suunnattua mainontaa rajoittaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-uutiset",
    category: "mielipide",
    title: "Uutisten seuraaminen",
    prompt:
      "Kerro mielipiteesi: onko tärkeää seurata uutisia joka päivä? Perustele.",
    hints: [
      "Mistä itse saat uutiset?",
      "Voiko kaikkiin uutisiin luottaa?",
      "Voiko uutisia seurata liikaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tekoaly",
    category: "mielipide",
    title: "Tekoäly arjessa",
    prompt:
      "Kerro mielipiteesi tekoälystä. Onko siitä enemmän hyötyä vai haittaa tavallisille ihmisille? Perustele.",
    hints: [
      "Käytätkö itse tekoälyä? Mihin?",
      "Miten tekoäly voi helpottaa työtä tai opiskelua?",
      "Mitä vaaroja tekoälyyn liittyy?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kirjastot",
    category: "mielipide",
    title: "Kirjastot",
    prompt:
      "Kerro mielipiteesi kirjastoista. Tarvitaanko kirjastoja vielä, kun paljon tietoa löytyy netistä? Perustele.",
    hints: [
      "Käytkö itse kirjastossa? Mitä teet siellä?",
      "Mitä muita palveluja kirjastoissa on kuin kirjoja?",
      "Kenelle kirjastot ovat erityisen tärkeitä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-lasten-harrastukset",
    category: "mielipide",
    title: "Lasten harrastukset",
    prompt:
      "Kerro mielipiteesi: pitäisikö jokaisella lapsella olla harrastus? Pitäisikö harrastusten olla ilmaisia? Perustele.",
    hints: [
      "Mitä lapsi oppii harrastuksessa?",
      "Onko harrastaminen perheille liian kallista?",
      "Voiko lapsella olla liikaa harrastuksia?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-vapaaehtoistyo",
    category: "mielipide",
    title: "Vapaaehtoistyö",
    prompt:
      "Kerro mielipiteesi vapaaehtoistyöstä. Kannattaako tehdä työtä ilman palkkaa muiden auttamiseksi? Perustele.",
    hints: [
      "Millaista vapaaehtoistyötä voi tehdä?",
      "Mitä hyötyä siitä on tekijälle itselleen?",
      "Oletko itse tehnyt vapaaehtoistyötä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-suomen-talvi",
    category: "mielipide",
    title: "Suomen talvi",
    prompt:
      "Kerro mielipiteesi Suomen talvesta. Onko pitkä ja pimeä talvi raskas vai mukava aika? Perustele.",
    hints: [
      "Mitä talvella voi tehdä?",
      "Miten pimeys vaikuttaa ihmisiin?",
      "Miten talvesta voi nauttia?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },

  {
    id: "mielipide-koulupuvut",
    category: "mielipide",
    title: "Koulupuvut",
    prompt:
      "Kerro mielipiteesi: pitäisikö suomalaisissa kouluissa käyttää koulupukua? Perustele.",
    hints: [
      "Mitä hyötyä koulupuvusta voisi olla?",
      "Onko oma pukeutuminen tärkeä osa nuoren identiteettiä?",
      "Vähentäisikö koulupuku kiusaamista tai vertailua?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-aanestys-netissa",
    category: "mielipide",
    title: "Äänestäminen netissä",
    prompt:
      "Kerro mielipiteesi: pitäisikö vaaleissa voida äänestää netissä? Perustele.",
    hints: [
      "Äänestäisivätkö useammat ihmiset, jos se olisi helpompaa?",
      "Onko nettiäänestys turvallinen?",
      "Mitä hyvää perinteisessä äänestyspaikassa on?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-aanestysika",
    category: "mielipide",
    title: "Äänestysikä",
    prompt:
      "Kerro mielipiteesi: pitäisikö 16-vuotiaiden saada äänestää vaaleissa? Perustele.",
    hints: [
      "Ovatko 16-vuotiaat tarpeeksi kypsiä päättämään yhteisistä asioista?",
      "Miten nuorten ääni kuuluu nykyään yhteiskunnassa?",
      "Mitä hyötyä tai haittaa muutoksesta olisi?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-turismin-rajoittaminen",
    category: "mielipide",
    title: "Turismin rajoittaminen",
    prompt:
      "Kerro mielipiteesi: pitäisikö suosituissa matkakohteissa rajoittaa turistien määrää? Perustele.",
    hints: [
      "Mitä hyötyä turisteista on paikallisille ihmisille?",
      "Millaisia ongelmia liian suuri turistien määrä aiheuttaa?",
      "Miten turismia voisi rajoittaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-nopeusrajoitukset",
    category: "mielipide",
    title: "Nopeusrajoitukset kaupungissa",
    prompt:
      "Kerro mielipiteesi: pitäisikö kaupunkien keskustoissa saada ajaa enintään 30 kilometriä tunnissa? Perustele.",
    hints: [
      "Lisäisivätkö hitaammat nopeudet liikenneturvallisuutta?",
      "Miten muutos vaikuttaisi autoilijoihin ja jalankulkijoihin?",
      "Mitä hyötyä tai haittaa siitä olisi ympäristölle?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-sahkoautot",
    category: "mielipide",
    title: "Sähköautot",
    prompt:
      "Kerro mielipiteesi sähköautoista. Pitäisikö kaikkien uusien autojen olla sähköautoja? Perustele.",
    hints: [
      "Ovatko sähköautot oikeasti ympäristöystävällisiä?",
      "Onko sähköauton hankkiminen liian kallista tavalliselle ihmiselle?",
      "Sopiiko sähköauto Suomen pitkille matkoille ja kylmiin talviin?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-energiajuomat",
    category: "mielipide",
    title: "Energiajuomat ja nuoret",
    prompt:
      "Kerro mielipiteesi: pitäisikö energiajuomien myynti alaikäisille kieltää? Perustele.",
    hints: [
      "Miksi nuoret juovat energiajuomia?",
      "Millaisia terveyshaittoja niistä voi olla?",
      "Kenen vastuulla nuorten terveys on: vanhempien, kauppojen vai valtion?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-valvontakamerat",
    category: "mielipide",
    title: "Valvontakamerat",
    prompt:
      "Kerro mielipiteesi: pitäisikö julkisilla paikoilla olla enemmän valvontakameroita? Perustele.",
    hints: [
      "Lisäävätkö kamerat turvallisuutta?",
      "Onko yksityisyys sinulle tärkeää?",
      "Missä paikoissa kamerat ovat mielestäsi tarpeellisia?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-valeuutiset",
    category: "mielipide",
    title: "Valeuutiset netissä",
    prompt:
      "Kerro mielipiteesi valeuutisista. Kenen vastuulla on estää väärän tiedon leviäminen netissä? Perustele.",
    hints: [
      "Miten tunnistat, onko uutinen totta?",
      "Pitäisikö somepalveluiden poistaa väärää tietoa?",
      "Miten koulu voisi opettaa lapsille medialukutaitoa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kulttuurin-tukeminen",
    category: "mielipide",
    title: "Kulttuurin tukeminen",
    prompt:
      "Kerro mielipiteesi: pitäisikö valtion ja kuntien tukea taidetta ja kulttuuria verorahoilla? Perustele.",
    hints: [
      "Miksi teatteri, musiikki ja museot ovat tärkeitä?",
      "Pitäisikö kulttuurin rahoittaa itsensä lipputuloilla?",
      "Mihin muuhun verorahoja tarvitaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-urheilijoiden-palkat",
    category: "mielipide",
    title: "Urheilijoiden palkat",
    prompt:
      "Kerro mielipiteesi: ansaitsevatko ammattiurheilijat liikaa rahaa? Perustele.",
    hints: [
      "Miksi huippu-urheilijoille maksetaan niin paljon?",
      "Ovatko jotkin muut ammatit yhteiskunnalle tärkeämpiä?",
      "Onko urheilijan ura lyhyt ja epävarma?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-tyopaikan-vaihtaminen",
    category: "mielipide",
    title: "Työpaikan vaihtaminen",
    prompt:
      "Kerro mielipiteesi: onko parempi pysyä samassa työpaikassa pitkään vai vaihtaa työpaikkaa usein? Perustele.",
    hints: [
      "Mitä hyötyä pitkästä työsuhteesta on?",
      "Mitä uusi työpaikka voi opettaa?",
      "Miten työpaikan vaihtaminen vaikuttaa palkkaan ja uraan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-avokonttori",
    category: "mielipide",
    title: "Avokonttori",
    prompt:
      "Kerro mielipiteesi avokonttoreista. Onko yhteinen avoin työtila hyvä paikka tehdä töitä? Perustele.",
    hints: [
      "Miten avokonttori vaikuttaa yhteistyöhön?",
      "Häiritsevätkö melu ja keskeytykset keskittymistä?",
      "Millainen on mielestäsi hyvä työympäristö?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ostaminen-velaksi",
    category: "mielipide",
    title: "Ostaminen velaksi",
    prompt:
      "Kerro mielipiteesi: onko järkevää ostaa tavaroita osamaksulla tai lainarahalla? Perustele.",
    hints: [
      "Mihin asioihin lainaa kannattaa ottaa?",
      "Millaisia riskejä pikavippeihin ja osamaksuun liittyy?",
      "Pitäisikö kulutusluottojen mainontaa rajoittaa?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-perustulo",
    category: "mielipide",
    title: "Perustulo",
    prompt:
      "Kerro mielipiteesi perustulosta. Pitäisikö jokaisen aikuisen saada valtiolta tietty summa rahaa joka kuukausi? Perustele.",
    hints: [
      "Miten perustulo vaikuttaisi ihmisten haluun tehdä töitä?",
      "Olisiko perustulo yksinkertaisempi kuin nykyiset tuet?",
      "Mistä rahat perustuloon saataisiin?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kotoa-muuttaminen",
    category: "mielipide",
    title: "Kotoa muuttaminen",
    prompt:
      "Kerro mielipiteesi: minkä ikäisenä nuoren pitäisi muuttaa pois vanhempiensa luota? Perustele.",
    hints: [
      "Mitä hyötyä on siitä, että muuttaa omaan kotiin nuorena?",
      "Miksi monet nuoret asuvat nykyään pitkään kotona?",
      "Onko asiassa eroja eri maiden ja kulttuurien välillä?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-kimppakamppa",
    category: "mielipide",
    title: "Kimppakämppä",
    prompt:
      "Kerro mielipiteesi: onko hyvä ajatus asua kimppakämpässä muiden ihmisten kanssa? Perustele.",
    hints: [
      "Mitä etuja yhteisasumisessa on?",
      "Millaisia riitoja kämppisten välille voi tulla?",
      "Millaisille ihmisille kimppakämppä sopii?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-isovanhempien-rooli",
    category: "mielipide",
    title: "Isovanhempien rooli",
    prompt:
      "Kerro mielipiteesi: kuinka paljon isovanhempien pitäisi osallistua lastenlastensa hoitoon ja kasvatukseen? Perustele.",
    hints: [
      "Mitä lapset voivat oppia isovanhemmiltaan?",
      "Onko oikein pyytää isovanhempia usein lapsenvahdiksi?",
      "Miten tilanne muuttuu, jos isovanhemmat asuvat kaukana?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-numeroarvosanat",
    category: "mielipide",
    title: "Numeroarvosanat koulussa",
    prompt:
      "Kerro mielipiteesi: pitäisikö alakoululaisten saada numeroarvosanoja vai vain sanallista palautetta? Perustele.",
    hints: [
      "Motivoivatko numerot oppimaan?",
      "Voivatko numerot aiheuttaa lapselle stressiä?",
      "Millainen palaute auttaa oppimaan parhaiten?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-etaopiskelu",
    category: "mielipide",
    title: "Etäopiskelu",
    prompt:
      "Kerro mielipiteesi: onko etäopiskelu netissä yhtä hyvä tapa oppia kuin lähiopetus luokassa? Perustele.",
    hints: [
      "Mitä etuja etäopiskelussa on?",
      "Onko kotona vaikea keskittyä opiskeluun?",
      "Kuinka tärkeää on tavata opettaja ja muut opiskelijat?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-metsien-suojelu",
    category: "mielipide",
    title: "Metsien suojelu",
    prompt:
      "Kerro mielipiteesi: pitäisikö Suomen metsiä suojella enemmän, vaikka se vähentäisi metsäteollisuuden työpaikkoja? Perustele.",
    hints: [
      "Miksi metsät ovat tärkeitä suomalaisille?",
      "Miten hakkuut vaikuttavat luontoon ja ilmastoon?",
      "Voiko metsiä käyttää ja suojella samaan aikaan?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-ilotulitteet",
    category: "mielipide",
    title: "Ilotulitteet",
    prompt:
      "Kerro mielipiteesi: pitäisikö ilotulitteiden myynti tavallisille ihmisille kieltää? Perustele.",
    hints: [
      "Kuuluvatko raketit mielestäsi uuteenvuoteen?",
      "Millaisia vaaroja ilotulitteisiin liittyy?",
      "Miten ilotulitteet vaikuttavat eläimiin ja ympäristöön?",
      "Olisiko kaupungin yhteinen ilotulitus parempi vaihtoehto?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-matkustaminen-yksin",
    category: "mielipide",
    title: "Matkustaminen yksin",
    prompt:
      "Kerro mielipiteesi: onko parempi matkustaa yksin vai yhdessä ystävien tai perheen kanssa? Perustele.",
    hints: [
      "Mitä vapautta yksin matkustaminen antaa?",
      "Mitä hauskaa on yhteisessä matkassa?",
      "Onko yksin matkustaminen turvallista?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-juhlien-kaupallisuus",
    category: "mielipide",
    title: "Juhlien kaupallisuus",
    prompt:
      "Kerro mielipiteesi: onko joulusta ja muista juhlista tullut liian kaupallisia? Perustele.",
    hints: [
      "Kuinka paljon rahaa ihmiset käyttävät lahjoihin?",
      "Mikä juhlissa on sinulle tärkeintä?",
      "Voisiko juhlia viettää halvemmin ja yksinkertaisemmin?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },
  {
    id: "mielipide-juomaraha",
    category: "mielipide",
    title: "Juomaraha",
    prompt:
      "Kerro mielipiteesi juomarahasta. Pitäisikö Suomessa antaa tippiä ravintoloissa ja takseissa samalla tavalla kuin monissa muissa maissa? Perustele.",
    hints: [
      "Millainen tippikulttuuri on sinun kotimaassasi?",
      "Pitäisikö palkan olla niin hyvä, ettei tippiä tarvita?",
      "Antaisitko tippiä, jos palvelu on erityisen hyvää?",
    ],
    prepSeconds: 60,
    speakSeconds: 120,
  },

  // --- Tilanne (quick reaction) ---
  {
    id: "tilanne-saa",
    category: "tilanne",
    title: "Millainen sää?",
    prompt:
      "Puhut puhelimessa ystäväsi kanssa. Ystäväsi kysyy, millainen sää on ollut viime aikoina. Vastaa.",
    prepSeconds: 15,
    speakSeconds: 20,
  },
  {
    id: "tilanne-apteekki",
    category: "tilanne",
    title: "Apteekissa",
    prompt:
      "Sinulla on jokin vaiva, ja tarvitset siihen lääkettä. Selitä asiasi apteekissa ja pyydä apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-remontti",
    category: "tilanne",
    title: "Epäonnistunut remontti",
    prompt:
      "Olet teettänyt remonttia asunnossasi. Et ole tyytyväinen lopputulokseen. Soita remontin tekijälle ja kerro, miten remontti on epäonnistunut.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-myohastyminen",
    category: "tilanne",
    title: "Myöhästyt juhlista",
    prompt:
      "Ystäväsi on kutsunut sinut syntymäpäivilleen. Juhlat alkavat kuudelta illalla, mutta pääset tulemaan vasta kahdeksalta. Soita ystävällesi, pahoittele ja kerro asiasta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-naapuri-meteli",
    category: "tilanne",
    title: "Naapurin meteli",
    prompt:
      "Naapurisi pitää kovaa meteliä myöhään illalla, etkä saa nukuttua. Mene puhumaan naapurillesi asiasta kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-viallinen-tuote",
    category: "tilanne",
    title: "Viallinen tuote",
    prompt:
      "Ostit kaupasta tuotteen, joka osoittautui vialliseksi. Mene kauppaan ja pyydä uutta tuotetta tai rahojasi takaisin.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-ravintola-varaus",
    category: "tilanne",
    title: "Pöytävaraus",
    prompt:
      "Haluat varata pöydän ravintolasta perjantai-illaksi. Soita ravintolaan ja tee varaus.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-tien-neuvominen",
    category: "tilanne",
    title: "Neuvo tie",
    prompt:
      "Turisti pysäyttää sinut kadulla ja kysyy, miten hän pääsee rautatieasemalle. Neuvo hänelle tie.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-laakariaika",
    category: "tilanne",
    title: "Lääkäriaika",
    prompt:
      "Sinun täytyy varata aika lääkärille. Soita terveyskeskukseen ja kerro, mikä sinua vaivaa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lomapyynto",
    category: "tilanne",
    title: "Lomapyyntö",
    prompt:
      "Haluat pitää lomaa ensi kuussa. Pyydä esimieheltäsi lupa ja kerro, milloin haluaisit lomaa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-illalliskutsu",
    category: "tilanne",
    title: "Kutsu illalliselle",
    prompt:
      "Haluat kutsua ystäväsi illalliselle kotiisi. Soita hänelle ja esitä kutsu.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kadonnut-laukku",
    category: "tilanne",
    title: "Unohtunut laukku",
    prompt:
      "Unohdit laukkusi bussiin. Soita löytötavaratoimistoon ja kysy, onko laukku löytynyt. Kuvaile laukkuasi.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kampaaja-peruminen",
    category: "tilanne",
    title: "Peru aika",
    prompt:
      "Sinulla on aika kampaajalle, mutta et pääsekään tulemaan. Soita kampaamoon ja peru aika kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-naapurin-pyynto",
    category: "tilanne",
    title: "Naapurin pyyntö",
    prompt:
      "Naapurisi pyytää sinua kastelemaan hänen kukkiaan hänen lomansa aikana. Vastaa pyyntöön.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-bussi-myohassa",
    category: "tilanne",
    title: "Bussi on myöhässä",
    prompt:
      "Olet menossa työhaastatteluun, mutta bussi on pahasti myöhässä. Soita ja kerro tilanteesta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },

  {
    id: "tilanne-kutsusta-kieltaytyminen",
    category: "tilanne",
    title: "Kieltäydy kutsusta",
    prompt:
      "Työkaverisi kutsuu sinut mökilleen viikonlopuksi, mutta sinulla on jo muita suunnitelmia. Kiitä kutsusta ja kieltäydy kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-valmistumisen-onnittelu",
    category: "tilanne",
    title: "Onnittele ystävää",
    prompt:
      "Ystäväsi on juuri valmistunut ja saanut ensimmäisen työpaikkansa. Onnittele häntä ja kysy uudesta työstä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kiitos-avusta",
    category: "tilanne",
    title: "Kiitä avusta",
    prompt:
      "Naapurisi auttoi sinua kantamaan huonekaluja, kun muutit taloon. Kiitä häntä avusta ja tarjoudu auttamaan häntä joskus itse.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-vaara-annos",
    category: "tilanne",
    title: "Väärä annos",
    prompt:
      "Olet ravintolassa. Tarjoilija tuo sinulle annoksen, jota et tilannut. Kerro asiasta tarjoilijalle ja pyydä tilaamaasi annosta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-sairastuminen",
    category: "tilanne",
    title: "Sairastuit",
    prompt:
      "Heräät aamulla kipeänä, etkä pysty lähtemään töihin. Soita esimiehellesi ja kerro tilanteesta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-tyokaverin-lohduttaminen",
    category: "tilanne",
    title: "Lohduta työkaveria",
    prompt:
      "Työkaverisi kertoo, että hänen koiransa kuoli eilen. Hän on hyvin surullinen. Lohduta häntä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-ruoan-kehuminen",
    category: "tilanne",
    title: "Kehu ruokaa",
    prompt:
      "Olet illalla ystäväsi luona syömässä. Hän on valmistanut herkullisen aterian. Kehu ruokaa ja kysy, miten hän on tehnyt sen.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-laturin-lainaaminen",
    category: "tilanne",
    title: "Laturin lainaaminen",
    prompt:
      "Olet kylässä ystäväsi luona. Sinun pitäisi soittaa tärkeä puhelu, mutta puhelimesi akku on loppumassa. Kysy, saisitko lainata hänen laturiaan.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-avun-tarjoaminen",
    category: "tilanne",
    title: "Tarjoa apua",
    prompt:
      "Näet kaupassa iäkkään ihmisen, joka ei ylety ottamaan tuotetta ylähyllyltä. Tarjoa hänelle apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-varattu-paikka",
    category: "tilanne",
    title: "Väärällä paikalla",
    prompt:
      "Olet varannut junasta istumapaikan, mutta paikallasi istuu joku toinen. Kerro asiasta hänelle kohteliaasti.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-hotellissa",
    category: "tilanne",
    title: "Hotellissa",
    prompt:
      "Olet hotellissa, eikä huoneesi suihku toimi. Mene vastaanottoon, kerro ongelmasta ja pyydä apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kampaamossa",
    category: "tilanne",
    title: "Kampaamossa",
    prompt:
      "Olet kampaamossa. Kampaaja kysyy, millaisen kampauksen haluat. Kerro, mitä haluat, ja kysy, kuinka paljon se maksaa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lomake-virastossa",
    category: "tilanne",
    title: "Lomake virastossa",
    prompt:
      "Olet virastossa hoitamassa asiaa, mutta et ymmärrä, mitä lomakkeeseen pitää kirjoittaa. Pyydä virkailijalta apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-puhu-hitaammin",
    category: "tilanne",
    title: "Puhu hitaammin",
    prompt:
      "Asioit Kelan toimistossa. Virkailija puhuu niin nopeasti, ettet ymmärrä kaikkea. Pyydä häntä puhumaan hitaammin ja selittämään asia uudelleen.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lapsi-sairas",
    category: "tilanne",
    title: "Lapsi on sairas",
    prompt:
      "Lapsesi on sairastunut, eikä hän pääse tänään kouluun. Soita opettajalle ja kerro asiasta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kotitehtava",
    category: "tilanne",
    title: "Kotitehtävä",
    prompt:
      "Olet suomen kielen kurssilla. Et ymmärtänyt, mitä kotitehtävässä pitää tehdä. Kysy asiaa opettajalta tunnin jälkeen.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-vuoronvaihto",
    category: "tilanne",
    title: "Vuoronvaihto",
    prompt:
      "Työkaverisi pyytää sinua tekemään hänen työvuoronsa lauantaina, mutta sinulla on jo muuta menoa. Kieltäydy ja ehdota toista ratkaisua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-uusi-tyokaveri",
    category: "tilanne",
    title: "Uusi työkaveri",
    prompt:
      "Työpaikallesi on tullut uusi työntekijä. Esittäydy hänelle ja kerro, mistä hän löytää kahvihuoneen ja muut tärkeät paikat.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-viikonlopun-suunnitelma",
    category: "tilanne",
    title: "Viikonlopun suunnitelma",
    prompt:
      "Ystäväsi kysyy, mitä voisitte tehdä yhdessä viikonloppuna. Ehdota jotakin mukavaa tekemistä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-talvivaatteet",
    category: "tilanne",
    title: "Talvivaatteet",
    prompt:
      "Ystäväsi on muuttamassa Suomeen ja kysyy, millaisia vaatteita hänen kannattaa ottaa mukaan talvea varten. Neuvo häntä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-vasynyt-tyokaveri",
    category: "tilanne",
    title: "Väsynyt työkaveri",
    prompt:
      "Työkaverisi valittaa, että hän nukkuu huonosti ja on koko ajan väsynyt. Anna hänelle neuvoja.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lahjan-ostaminen",
    category: "tilanne",
    title: "Lahjan ostaminen",
    prompt:
      "Haluat ostaa lahjan ystävällesi, mutta et tiedä, mitä valitsisit. Pyydä myyjältä neuvoa.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-paidan-vaihto",
    category: "tilanne",
    title: "Vaihda paita",
    prompt:
      "Sait lahjaksi villapaidan, joka on sinulle liian pieni. Mene kauppaan ja kysy, voitko vaihtaa sen isompaan kokoon.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-vaara-hinta",
    category: "tilanne",
    title: "Väärä hinta",
    prompt:
      "Kaupan kassalla huomaat, että tuotteen hinta on korkeampi kuin hyllyn hintalapussa. Kerro asiasta myyjälle.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-peruttu-juna",
    category: "tilanne",
    title: "Peruttu juna",
    prompt:
      "Olet asemalla, ja kuulet, että junasi on peruttu. Mene asiakaspalveluun ja kysy, miten pääset perille.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-taksin-tilaaminen",
    category: "tilanne",
    title: "Taksin tilaaminen",
    prompt:
      "Sinun täytyy päästä lentokentälle aikaisin huomenna aamulla. Soita taksikeskukseen ja tilaa taksi.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-pysakointi",
    category: "tilanne",
    title: "Auto tiellä",
    prompt:
      "Naapurisi auto on pysäköity niin, ettet pääse ajamaan omaa autoasi pois pihalta. Mene puhumaan hänelle.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kylma-asunto",
    category: "tilanne",
    title: "Kylmä asunto",
    prompt:
      "Asuntosi patterit eivät lämpene, ja sisällä on kylmä. Soita huoltoyhtiöön ja kerro ongelmasta.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-isoaidin-syntymapaiva",
    category: "tilanne",
    title: "Onnittele isoäitiä",
    prompt:
      "Isoäitisi täyttää tänään 80 vuotta. Soita hänelle ja onnittele häntä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lasten-haku",
    category: "tilanne",
    title: "Kuka hakee lapset?",
    prompt:
      "Puolisosi kysyy, voitko hakea lapset päiväkodista tänään. Olet kuitenkin töissä myöhään. Vastaa ja ehdota ratkaisua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-lainattu-kirja",
    category: "tilanne",
    title: "Tahra kirjassa",
    prompt:
      "Lainasit ystävältäsi kirjan, ja siihen tuli vahingossa kahvitahra. Palauta kirja, pahoittele ja kerro, miten voisit korvata vahingon.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-unohtunut-syntymapaiva",
    category: "tilanne",
    title: "Unohtunut syntymäpäivä",
    prompt:
      "Unohdit ystäväsi syntymäpäivän. Soita hänelle seuraavana päivänä, pahoittele ja onnittele häntä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-tyokaverin-kehuminen",
    category: "tilanne",
    title: "Hyvä esitys",
    prompt:
      "Työkaverisi piti palaverissa hyvän esityksen. Kehu häntä palaverin jälkeen.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-matkailuneuvonta",
    category: "tilanne",
    title: "Matkailuneuvonnassa",
    prompt:
      "Olet matkalla uudessa kaupungissa. Mene matkailuneuvontaan ja kysy, mitä kaupungissa kannattaa nähdä.",
    prepSeconds: 20,
    speakSeconds: 30,
  },
  {
    id: "tilanne-kirjastossa",
    category: "tilanne",
    title: "Kirjastossa",
    prompt:
      "Etsit kirjastosta suomen kielen oppikirjaa, mutta et löydä sitä. Pyydä kirjastovirkailijalta apua.",
    prepSeconds: 20,
    speakSeconds: 30,
  },

  // --- Puhelu (dialogue / phone call) ---
  {
    id: "puhelu-juhlasali",
    category: "puhelu",
    title: "Juhlasalin vuokraus",
    prompt:
      "Aiot järjestää isot juhlat. Tarvitset juhlaa varten tilan ja päätät vuokrata juhlasalin. Keksi itse, mikä juhla on kyseessä. Soitat juhlapalveluun: esittele itsesi, kerro, milloin ja kuinka monelle hengelle juhlat ovat, kysy tarjoilusta ja hinnasta.",
    hints: [
      "Esittele itsesi ja kerro asiasi.",
      "Kerro juhlan ajankohta ja vieraiden määrä.",
      "Kysy tarjoilusta ja hinnasta.",
      "Päätä puhelu kohteliaasti.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-myynti",
    category: "puhelu",
    title: "Tavaran myynti",
    prompt:
      "Olet laittanut myytävänä-ilmoituksen lehteen. Saat puhelun kiinnostuneelta ostajalta. Keksi itse, mitä tavaraa olet myymässä. Vastaa puheluun, kuvaile tavaraa, vastaa ostajan kysymyksiin ja ehdota tapaamisaikaa ja -paikkaa.",
    hints: [
      "Vastaa puhelimeen ja kerro, mitä myyt.",
      "Kuvaile tavaraa: kunto, ikä, hinta.",
      "Ehdota, missä ja milloin voitte tavata.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-junat",
    category: "puhelu",
    title: "Junan aikataulut",
    prompt:
      "Olet lähdössä perheesi kanssa lomalle ensi viikolla. Soitat rautatieasemalle ja kysyt junien aikatauluja. Kerro, minne ja milloin haluatte matkustaa, ja kysy sopivista junavuoroista ja lippujen hinnoista.",
    hints: [
      "Kerro, minne ja milloin haluatte matkustaa.",
      "Kysy sopivia junavuoroja.",
      "Kysy lippujen hinnoista.",
    ],
    prepSeconds: 20,
    speakSeconds: 60,
  },
  {
    id: "puhelu-huoltoyhtio",
    category: "puhelu",
    title: "Ongelma kotona",
    prompt:
      "Sinulla on ongelma kotona, esimerkiksi hana vuotaa tai lämmitys ei toimi. Soita huoltoyhtiöön, kuvaile ongelma ja sovi, milloin korjaaja voi tulla.",
    hints: [
      "Kerro, kuka olet ja missä asut.",
      "Kuvaile ongelma tarkasti.",
      "Sovi korjaajan tuloajasta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-hotellivaraus",
    category: "puhelu",
    title: "Hotellihuoneen varaus",
    prompt:
      "Suunnittelet lomamatkaa. Soita hotelliin ja varaa huone. Kerro ajankohta ja henkilömäärä sekä kysy hinnasta ja aamiaisesta.",
    hints: [
      "Kerro, milloin ja kuinka monelle henkilölle.",
      "Kysy huoneen hinnasta.",
      "Kysy aamiaisesta ja muista palveluista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kurssi-ilmoittautuminen",
    category: "puhelu",
    title: "Kurssille ilmoittautuminen",
    prompt:
      "Haluat ilmoittautua suomen kielen kurssille. Soita kansalaisopistoon, kysy kurssin ajankohdasta, hinnasta ja tasosta ja ilmoittaudu kurssille.",
    hints: [
      "Kerro, mille kurssille haluat.",
      "Kysy ajankohdasta ja hinnasta.",
      "Ilmoittaudu ja anna tietosi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-asunnon-vuokraus",
    category: "puhelu",
    title: "Vuokra-asunto",
    prompt:
      "Näit ilmoituksen vuokrattavasta asunnosta. Soita vuokranantajalle ja kysy asunnosta: koko, vuokra, sijainti ja milloin voisit tulla katsomaan asuntoa.",
    hints: [
      "Kysy asunnon koosta ja vuokrasta.",
      "Kysy sijainnista ja kunnosta.",
      "Sovi, milloin voit tulla katsomaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-lentojen-muutos",
    category: "puhelu",
    title: "Lennon muuttaminen",
    prompt:
      "Sinun täytyy muuttaa lentosi ajankohtaa. Soita lentoyhtiöön, kerro tilanteesi ja kysy, mitä vaihtoehtoja on.",
    hints: [
      "Kerro varauksesi tiedot.",
      "Kerro, miksi haluat muuttaa lentoa.",
      "Kysy vaihtoehdoista ja mahdollisista maksuista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-haastattelu",
    category: "puhelu",
    title: "Toimittajan haastattelu",
    prompt:
      "Kaupunkiuutisten toimittaja soittaa sinulle ja haluaa haastatella sinua vapaa-ajastasi ja harrastuksistasi. Vastaa toimittajan kysymyksiin.",
    hints: [
      "Kerro, mitä teet vapaa-ajallasi.",
      "Kerro harrastuksistasi.",
      "Perustele, miksi pidät niistä.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-gallup-arki",
    category: "puhelu",
    title: "Gallup-kysely arjesta",
    prompt:
      "Sinulle soitetaan gallup-kyselystä. Kyselijä kysyy tavallisesta arjestasi ja päivärutiineistasi. Vastaa kysymyksiin.",
    hints: [
      "Kerro, millainen tavallinen päiväsi on.",
      "Kerro rutiineistasi aamulla ja illalla.",
      "Kerro, mitä teet vapaa-ajalla.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kela-asumistuki",
    category: "puhelu",
    title: "Asumistuki Kelasta",
    prompt:
      "Olet muuttanut uuteen asuntoon, ja tulosi ovat pienet. Soita Kelaan ja kysy asumistuesta. Kerro tilanteestasi ja kysy, kuka voi saada tukea, miten sitä haetaan ja mitä liitteitä hakemukseen tarvitaan.",
    hints: [
      "Esittele itsesi ja kerro tilanteestasi.",
      "Kysy, voitko saada asumistukea.",
      "Kysy, miten tukea haetaan ja mitä liitteitä tarvitaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-verokortti",
    category: "puhelu",
    title: "Verokortin muutos",
    prompt:
      "Olet saanut uuden työpaikan, ja palkkasi on nyt suurempi kuin ennen. Soita verotoimistoon. Kerro tilanteestasi ja kysy, miten saat uuden verokortin ja mitä tietoja siihen tarvitaan.",
    hints: [
      "Kerro, miksi soitat.",
      "Kerro uudesta työstäsi ja tuloistasi.",
      "Kysy, miten ja milloin saat uuden verokortin.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-pankkikortti",
    category: "puhelu",
    title: "Kadonnut pankkikortti",
    prompt:
      "Huomaat, että pankkikorttisi on kadonnut. Soita pankkiin. Kerro, milloin ja missä huomasit kortin kadonneen, pyydä sulkemaan kortti ja kysy, miten saat uuden kortin.",
    hints: [
      "Kerro, kuka olet ja mitä on tapahtunut.",
      "Pyydä sulkemaan kortti heti.",
      "Kysy, milloin ja miten saat uuden kortin.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-vakuutus-polkupyora",
    category: "puhelu",
    title: "Varastettu polkupyörä",
    prompt:
      "Polkupyöräsi on varastettu kerrostalon pihalta. Olet jo tehnyt rikosilmoituksen poliisille. Soita vakuutusyhtiöön, kerro, mitä tapahtui, kuvaile pyörää ja kysy, korvaako kotivakuutus varastetun pyörän.",
    hints: [
      "Kerro, mitä tapahtui ja milloin.",
      "Kuvaile pyörää: merkki, ikä ja hinta.",
      "Kysy korvauksesta ja tarvittavista papereista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-terveyskeskus",
    category: "puhelu",
    title: "Lääkäriaika terveyskeskukseen",
    prompt:
      "Sinulla on ollut kovaa kuumetta ja kurkkukipua jo usean päivän ajan. Soita terveyskeskukseen. Kuvaile oireitasi ja yritä saada aika lääkärille mahdollisimman pian.",
    hints: [
      "Kerro nimesi ja miksi soitat.",
      "Kuvaile oireitasi ja kerro, kuinka kauan ne ovat kestäneet.",
      "Sovi vastaanottoaika.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-hammaslaakari",
    category: "puhelu",
    title: "Hammassärky",
    prompt:
      "Hampaaseesi sattuu kovasti, etkä pystynyt nukkumaan viime yönä. Soita hammaslääkäriasemalle. Kerro ongelmastasi, kysy, pääsetkö vastaanotolle jo tänään, ja kysy käynnin hinnasta.",
    hints: [
      "Kuvaile, mihin sattuu ja kuinka kauan kipu on kestänyt.",
      "Kysy, pääsetkö vastaanotolle jo tänään.",
      "Kysy käynnin hinnasta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-elainlaakari",
    category: "puhelu",
    title: "Sairas lemmikki",
    prompt:
      "Lemmikkisi on sairastunut. Keksi itse, mikä eläin on kyseessä ja mitä oireita sillä on. Soita eläinlääkäriin, kuvaile oireita, kysy neuvoa ja sovi vastaanottoaika.",
    hints: [
      "Kerro, mikä lemmikki sinulla on.",
      "Kuvaile oireita ja kerro, milloin ne alkoivat.",
      "Sovi aika vastaanotolle.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kirjasto",
    category: "puhelu",
    title: "Myöhästyneet kirjat",
    prompt:
      "Olet lainannut kirjastosta kirjoja, mutta laina-aika on jo päättynyt. Et ole ehtinyt palauttaa kirjoja, koska olet ollut matkoilla. Soita kirjastoon, selitä tilanteesi, kysy, voitko uusia lainat, ja kysy myöhästymismaksuista.",
    hints: [
      "Kerro, mitä kirjoja sinulla on lainassa.",
      "Selitä, miksi et ole palauttanut niitä.",
      "Kysy lainojen uusimisesta ja myöhästymismaksuista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kadonnut-paketti",
    category: "puhelu",
    title: "Kadonnut paketti",
    prompt:
      "Olet tilannut tavaraa verkkokaupasta. Sait viestin, että paketti on toimitettu pakettiautomaattiin, mutta sitä ei löydy sieltä. Soita kuljetusyhtiön asiakaspalveluun, kerro tilanteesi ja kysy, mitä asialle voidaan tehdä.",
    hints: [
      "Kerro, mitä olet tilannut ja milloin.",
      "Kerro, mitä pakettiautomaatilla tapahtui.",
      "Kysy, miten paketti löydetään tai korvataan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-sahkosopimus",
    category: "puhelu",
    title: "Sähkösopimus",
    prompt:
      "Olet muuttamassa uuteen asuntoon ensi kuussa. Soita sähköyhtiöön ja tee uusi sähkösopimus. Kerro muuttopäivä ja uusi osoite ja kysy eri sopimusvaihtoehdoista ja hinnoista.",
    hints: [
      "Kerro, milloin ja mihin muutat.",
      "Kysy erilaisista sähkösopimuksista.",
      "Valitse sopimus ja kysy, mitä tietoja tarvitaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-nettiliittyma",
    category: "puhelu",
    title: "Netti ei toimi",
    prompt:
      "Kotisi nettiyhteys ei ole toiminut kahteen päivään. Tarvitset nettiä, koska teet etätöitä. Soita operaattorin asiakaspalveluun, kuvaile ongelma ja kysy, milloin vika korjataan ja saatko hyvitystä.",
    hints: [
      "Kerro, kuka olet ja mikä liittymä sinulla on.",
      "Kuvaile ongelma ja kerro, mitä olet jo kokeillut.",
      "Kysy, milloin vika korjataan ja saatko hyvitystä.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-isannoitsija-melu",
    category: "puhelu",
    title: "Meluava naapuri",
    prompt:
      "Naapurisi pitää usein kovaa ääntä myöhään illalla, etkä saa nukuttua. Olet jo yrittänyt puhua naapurin kanssa, mutta tilanne ei ole muuttunut. Soita isännöitsijälle, kerro ongelmasta ja kysy, mitä asialle voidaan tehdä.",
    hints: [
      "Kerro, kuka olet ja missä asut.",
      "Kuvaile ongelmaa: mitä, milloin ja kuinka usein.",
      "Kysy, mitä isännöitsijä voi tehdä asian hyväksi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-autokorjaamo",
    category: "puhelu",
    title: "Auton korjaus",
    prompt:
      "Autostasi kuuluu outo ääni aina, kun jarrutat. Soita autokorjaamoon. Kerro, millainen auto sinulla on, kuvaile ongelmaa ja sovi aika korjaamolle. Kysy myös hinnasta ja siitä, kauanko korjaus kestää.",
    hints: [
      "Kerro auton merkki ja malli.",
      "Kuvaile ongelmaa tarkasti.",
      "Sovi aika ja kysy hinnasta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-taksi",
    category: "puhelu",
    title: "Taksin tilaus",
    prompt:
      "Sinun täytyy päästä huomenna aikaisin aamulla lentokentälle. Soita taksikeskukseen ja tilaa taksi. Kerro osoitteesi, noutoaika ja matkustajien määrä ja kysy matkan hinnasta ja maksutavoista.",
    hints: [
      "Kerro osoite ja noutoaika.",
      "Kerro matkustajien ja matkatavaroiden määrä.",
      "Kysy hinnasta ja maksutavoista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kuntosali",
    category: "puhelu",
    title: "Kuntosalin jäsenyys",
    prompt:
      "Haluat aloittaa säännöllisen liikunnan, ja asuinalueellesi on avattu uusi kuntosali. Soita kuntosalille ja kysy aukioloajoista, jäsenyyden hinnasta ja ryhmäliikuntatunneista.",
    hints: [
      "Kerro, miksi soitat.",
      "Kysy aukioloajoista ja hinnoista.",
      "Kysy ryhmätunneista ja mahdollisesta kokeilukerrasta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kampaamo",
    category: "puhelu",
    title: "Kampaamoaika",
    prompt:
      "Olet menossa ensi viikolla tärkeään juhlaan ja haluat käydä kampaajalla ennen sitä. Soita kampaamoon ja varaa aika. Kerro, millaisen hiustenleikkuun tai kampauksen haluat, ja kysy hinnasta.",
    hints: [
      "Kerro, milloin tarvitset ajan.",
      "Kuvaile, millaisen leikkauksen tai kampauksen haluat.",
      "Kysy hinnasta ja vahvista aika.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-paivakoti",
    category: "puhelu",
    title: "Päiväkotipaikka",
    prompt:
      "Perheesi on muuttanut uudelle paikkakunnalle, ja lapsesi tarvitsee hoitopaikan. Soita päiväkotiin. Kerro lapsestasi ja tilanteestanne ja kysy, onko päiväkodissa vapaita paikkoja ja miten hoitopaikkaa haetaan.",
    hints: [
      "Kerro lapsen ikä ja milloin hoitoa tarvitaan.",
      "Kysy vapaista paikoista ja hoitoajoista.",
      "Kysy, miten hoitopaikkaa haetaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-koulu-poissaolo",
    category: "puhelu",
    title: "Lapsi on sairaana",
    prompt:
      "Lapsesi on sairastunut eikä pääse tänään kouluun. Soita lapsesi opettajalle. Kerro, mikä lasta vaivaa ja kuinka kauan hän on luultavasti poissa, ja kysy, miten lapsi saa tiedon läksyistä ja kokeista.",
    hints: [
      "Kerro, kuka olet ja kenen vanhempi olet.",
      "Kerro, mikä lasta vaivaa ja kuinka kauan poissaolo kestää.",
      "Kysy läksyistä ja tulevista kokeista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-sairausloma",
    category: "puhelu",
    title: "Sairauspoissaolo",
    prompt:
      "Heräät aamulla kuumeisena etkä pysty menemään töihin. Soita esimiehellesi. Kerro, että olet sairastunut, arvioi, kuinka kauan olet poissa, ja sovi, kuka hoitaa tärkeimmät työtehtäväsi.",
    hints: [
      "Kerro, että olet sairas ja mitä oireita sinulla on.",
      "Arvioi, kuinka kauan olet poissa.",
      "Sovi, miten työtehtävät hoidetaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-tyohaastattelu-kutsu",
    category: "puhelu",
    title: "Kutsu työhaastatteluun",
    prompt:
      "Olet hakenut työpaikkaa. Yrityksen rekrytoija soittaa sinulle ja kutsuu sinut työhaastatteluun. Vastaa puheluun, kerro lyhyesti itsestäsi ja sovi haastatteluaika. Kysy myös, mitä haastatteluun pitää ottaa mukaan.",
    hints: [
      "Kiitä kutsusta ja kerro lyhyesti itsestäsi.",
      "Sovi sopiva haastatteluaika.",
      "Kysy haastattelupaikasta ja siitä, mitä pitää ottaa mukaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kirpputori",
    category: "puhelu",
    title: "Kirpputoripöydän varaus",
    prompt:
      "Olet siivonnut kotiasi ja haluat myydä vanhoja tavaroitasi kirpputorilla. Soita kirpputorille ja varaa myyntipöytä. Kysy pöydän hinnasta, vuokra-ajasta ja siitä, miten myynti käytännössä toimii.",
    hints: [
      "Kerro, mitä tavaroita haluat myydä.",
      "Kysy pöydän hinnasta ja vapaista ajoista.",
      "Kysy, miten tavarat hinnoitellaan ja miten saat rahat.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-pitopalvelu",
    category: "puhelu",
    title: "Pitopalvelun tilaus",
    prompt:
      "Olet järjestämässä valmistujaisjuhlia kotonasi. Soita pitopalveluun ja tilaa ruoat juhliin. Kerro vieraiden määrä ja juhlan ajankohta, kysy ruokavaihtoehdoista ja kerro vieraiden erityisruokavalioista.",
    hints: [
      "Kerro juhlan ajankohta ja vieraiden määrä.",
      "Kysy ruokavaihtoehdoista ja hinnoista.",
      "Kerro erityisruokavalioista ja sovi toimituksesta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-matkatoimisto",
    category: "puhelu",
    title: "Matkan varaus",
    prompt:
      "Haluat lähteä lomalle lämpimään maahan. Soita matkatoimistoon. Kerro, milloin ja kenen kanssa haluat matkustaa ja millaista lomaa toivot, ja kysy eri vaihtoehdoista ja hinnoista.",
    hints: [
      "Kerro, milloin ja kenen kanssa matkustat.",
      "Kerro, millaista lomaa toivot.",
      "Kysy vaihtoehdoista ja hinnoista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-loytotavarat",
    category: "puhelu",
    title: "Löytötavaratoimisto",
    prompt:
      "Unohdit laukkusi bussiin matkalla töihin. Soita liikennelaitoksen löytötavaratoimistoon. Kerro, milloin ja millä bussilla matkustit, kuvaile laukkua ja sen sisältöä ja kysy, miten saat laukun takaisin.",
    hints: [
      "Kerro, milloin ja millä linjalla matkustit.",
      "Kuvaile laukkua ja kerro, mitä siinä oli.",
      "Kysy, miten ja mistä voit hakea laukun.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-ravintola-poytavaraus",
    category: "puhelu",
    title: "Pöytävaraus ravintolaan",
    prompt:
      "Haluat viedä ystäväsi ravintolaan hänen syntymäpäivänsä kunniaksi. Soita ravintolaan ja varaa pöytä. Kerro päivä, kellonaika ja henkilömäärä ja kysy ruokalistasta ja erityisruokavalioista.",
    hints: [
      "Kerro, milloin ja kuinka monelle varaat pöydän.",
      "Kerro, että kyseessä on syntymäpäivä.",
      "Kysy ruokalistasta ja allergioiden huomioimisesta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kysely-liikunta",
    category: "puhelu",
    title: "Kysely liikunnasta",
    prompt:
      "Sinulle soitetaan tutkimuslaitoksesta. Kyselijä tekee tutkimusta ihmisten liikuntatottumuksista. Vastaa kysymyksiin: kerro, miten ja kuinka usein liikut ja mitä mieltä olet asuinalueesi liikuntamahdollisuuksista.",
    hints: [
      "Kerro, miten ja kuinka usein liikut.",
      "Kerro, mikä motivoi sinua liikkumaan.",
      "Kerro, mitä mieltä olet asuinalueesi liikuntapaikoista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kysely-ruoka",
    category: "puhelu",
    title: "Kysely ruokatottumuksista",
    prompt:
      "Sinulle soitetaan markkinatutkimuslaitoksesta. Kyselijä kysyy ruokatottumuksistasi. Vastaa kysymyksiin: kerro, mitä syöt tavallisesti, missä käyt ruokaostoksilla ja kuinka usein syöt ulkona.",
    hints: [
      "Kerro, mitä syöt tavallisena päivänä.",
      "Kerro, missä ja kuinka usein käyt kaupassa.",
      "Kerro, kuinka usein syöt ravintolassa ja miksi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-ystava-muutto",
    category: "puhelu",
    title: "Ystävä pyytää apua",
    prompt:
      "Ystäväsi soittaa sinulle ja pyytää apua muuttoon ensi lauantaina. Sinulla on kuitenkin jo muuta ohjelmaa sille päivälle. Vastaa puheluun, selitä tilanteesi ja ehdota, miten voisit silti auttaa.",
    hints: [
      "Kerro, miksi et pääse auttamaan lauantaina.",
      "Ehdota toista tapaa tai aikaa auttaa.",
      "Sovi, milloin ja miten autat.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-reklamaatio",
    category: "puhelu",
    title: "Rikkinäinen tuote",
    prompt:
      "Ostit verkkokaupasta uuden kahvinkeittimen, mutta se lakkasi toimimasta jo viikon käytön jälkeen. Soita verkkokaupan asiakaspalveluun. Kerro, mitä ostit ja milloin, kuvaile vikaa ja kerro, haluatko uuden laitteen vai rahat takaisin.",
    hints: [
      "Kerro, mitä ostit ja milloin.",
      "Kuvaile, mikä laitteessa on vikana.",
      "Kerro, haluatko uuden laitteen vai rahat takaisin.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-asukaskysely",
    category: "puhelu",
    title: "Asukaskysely",
    prompt:
      "Sinulle soitetaan kaupungin asukaskyselystä. Kyselijä haluaa tietää, mitä mieltä olet asuinalueesi palveluista. Vastaa kysymyksiin ja kerro, mikä alueellasi on hyvin ja mitä pitäisi parantaa.",
    hints: [
      "Kerro, missä asut ja kuinka kauan olet asunut siellä.",
      "Kerro, mitkä palvelut alueellasi ovat hyviä.",
      "Kerro, mitä pitäisi parantaa ja miksi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-tyollisyyspalvelut",
    category: "puhelu",
    title: "Työnhaun aloittaminen",
    prompt:
      "Työsopimuksesi on päättymässä, ja haluat ilmoittautua työnhakijaksi. Soita kunnan työllisyyspalveluihin. Kerro tilanteestasi, koulutuksestasi ja työkokemuksestasi ja kysy, miten työnhaku aloitetaan ja millaista apua voit saada.",
    hints: [
      "Kerro, milloin työsi päättyy ja miksi soitat.",
      "Kerro koulutuksestasi ja työkokemuksestasi.",
      "Kysy, millaista apua ja koulutusta voit saada.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-siivouspalvelu",
    category: "puhelu",
    title: "Kotisiivouksen tilaus",
    prompt:
      "Olet hyvin kiireinen ja haluat tilata kotiisi siivouspalvelun. Soita siivousyritykseen. Kerro, millainen asuntosi on ja mitä haluat siivottavan, ja kysy hinnasta ja siitä, kuinka usein siivooja voisi käydä.",
    hints: [
      "Kerro asunnon koko ja mitä pitää siivota.",
      "Kysy hinnasta ja kotitalousvähennyksestä.",
      "Sovi, kuinka usein ja milloin siivooja tulee.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-muuttofirma",
    category: "puhelu",
    title: "Muuttopalvelu",
    prompt:
      "Muutat perheesi kanssa isompaan asuntoon toiseen kaupunkiin. Soita muuttofirmaan ja pyydä tarjous muutosta. Kerro, mistä ja mihin muutatte, milloin muutto on ja kuinka paljon tavaraa teillä on.",
    hints: [
      "Kerro muuton ajankohta ja osoitteet.",
      "Kerro, kuinka paljon ja millaisia tavaroita teillä on.",
      "Kysy hinnasta ja siitä, mitä palveluun kuuluu.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-naapurin-kissa",
    category: "puhelu",
    title: "Kissan hoitaminen",
    prompt:
      "Naapurisi soittaa sinulle. Hän on lähdössä viikoksi matkalle ja kysyy, voisitko hoitaa hänen kissaansa sillä aikaa. Vastaa puheluun, kerro, voitko auttaa, ja kysy, mitä kaikkea kissan hoitoon kuuluu.",
    hints: [
      "Kerro, voitko auttaa ja milloin.",
      "Kysy kissan ruokinnasta ja muusta hoidosta.",
      "Sovi, miten saat avaimen ja miten pidätte yhteyttä.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-lapsen-harrastus",
    category: "puhelu",
    title: "Lapsen harrastus",
    prompt:
      "Lapsesi haluaa aloittaa uuden harrastuksen. Keksi itse, mikä harrastus on kyseessä. Soita urheiluseuraan tai harrastusryhmän ohjaajalle. Kerro lapsestasi ja kysy harjoitusajoista, hinnasta ja tarvittavista varusteista.",
    hints: [
      "Kerro lapsen ikä ja aiempi kokemus harrastuksesta.",
      "Kysy harjoitusajoista ja -paikasta.",
      "Kysy hinnasta ja tarvittavista varusteista.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-tyovuoron-vaihto",
    category: "puhelu",
    title: "Työvuoron vaihto",
    prompt:
      "Työkaverisi soittaa sinulle ja pyytää, että vaihtaisit työvuoroa hänen kanssaan ensi viikolla. Vastaa puheluun, kerro, sopiiko vaihto sinulle, ja sovi, miten asiasta ilmoitetaan esimiehelle.",
    hints: [
      "Kysy, mistä vuorosta on kyse ja miksi hän haluaa vaihtaa.",
      "Kerro, sopiiko vaihto sinulle.",
      "Sovi, kuka ilmoittaa vaihdosta esimiehelle.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-kysely-joukkoliikenne",
    category: "puhelu",
    title: "Kysely joukkoliikenteestä",
    prompt:
      "Sinulle soitetaan liikennelaitoksen asiakaskyselystä. Kyselijä kysyy, miten liikut kaupungissa ja mitä mieltä olet joukkoliikenteestä. Vastaa kysymyksiin ja kerro, mitä pitäisi parantaa.",
    hints: [
      "Kerro, millä kulkuvälineillä liikut ja kuinka usein.",
      "Kerro, mikä joukkoliikenteessä toimii hyvin.",
      "Kerro, mitä pitäisi parantaa ja miksi.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-ystavan-vierailu",
    category: "puhelu",
    title: "Ystävän vierailu",
    prompt:
      "Ulkomailla asuva ystäväsi soittaa sinulle. Hän aikoo tulla käymään Suomessa ensi kesänä ja kysyy neuvoja matkaan. Vastaa puheluun ja kerro, mikä aika on hyvä tulla, mitä Suomessa kannattaa nähdä ja mitä matkalle pitää ottaa mukaan.",
    hints: [
      "Kerro, mikä aika on paras vierailulle.",
      "Suosittele nähtävyyksiä ja tekemistä.",
      "Neuvo, mitä vaatteita ja tavaroita kannattaa ottaa mukaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-konserttiliput",
    category: "puhelu",
    title: "Konserttilippujen palautus",
    prompt:
      "Olet ostanut liput konserttiin, mutta et pääsekään sinne, koska sinulle on tullut este. Soita lipunmyyntiin. Kerro tilanteestasi ja kysy, voitko palauttaa liput tai vaihtaa ne toiseen esitykseen.",
    hints: [
      "Kerro, mihin konserttiin ostit liput ja milloin.",
      "Selitä, miksi et pääse konserttiin.",
      "Kysy lippujen palauttamisesta tai vaihtamisesta.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
  {
    id: "puhelu-tutkimus-kielenoppiminen",
    category: "puhelu",
    title: "Haastattelu kielenoppimisesta",
    prompt:
      "Yliopiston tutkija soittaa sinulle. Hän tekee tutkimusta siitä, miten aikuiset oppivat suomen kieltä. Vastaa tutkijan kysymyksiin ja kerro, miten olet oppinut suomea, mikä on ollut vaikeaa ja mikä on auttanut sinua eniten.",
    hints: [
      "Kerro, milloin ja miten aloitit suomen opiskelun.",
      "Kerro, mikä suomessa on ollut vaikeaa.",
      "Kerro, mikä on auttanut sinua oppimaan.",
    ],
    prepSeconds: 30,
    speakSeconds: 90,
  },
];

export function getTask(id: string): SpeakingTask | undefined {
  return SPEAKING_TASKS.find((t) => t.id === id);
}

export function isTaskCategory(value: string): value is TaskCategory {
  return (CATEGORY_ORDER as string[]).includes(value);
}

export function tasksInCategory(category: TaskCategory): SpeakingTask[] {
  return SPEAKING_TASKS.filter((t) => t.category === category);
}

// --- URLs. Each task type has a hub page and each task its own page:
//   /speaking/kerronta            (hub)
//   /speaking/kerronta/harrastus  (task "kerronta-harrastus")

/** URL slug of a task: its id without the category prefix. */
export function taskSlug(task: SpeakingTask): string {
  return task.id.slice(task.category.length + 1);
}

export function categoryPath(category: TaskCategory): string {
  return `/speaking/${category}`;
}

export function taskPath(task: SpeakingTask): string {
  return `${categoryPath(task.category)}/${taskSlug(task)}`;
}

export function getTaskBySlug(
  category: TaskCategory,
  slug: string,
): SpeakingTask | undefined {
  return getTask(`${category}-${slug}`);
}

// --- Formatting shared by the practice UI and the server-rendered pages ---

/** mm:ss, e.g. 90 → "1:30". */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** The most common prep/speak timing in a list of tasks. */
export function typicalTiming(tasks: SpeakingTask[]) {
  const counts = new Map<string, number>();
  for (const t of tasks) {
    const key = `${t.prepSeconds}/${t.speakSeconds}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const [best] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [prep, speak] = (best?.[0] ?? "0/0").split("/").map(Number);
  return { prep, speak };
}
