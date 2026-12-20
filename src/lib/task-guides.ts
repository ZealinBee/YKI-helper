// Language-independent parts of the guide for each YKI speaking task type:
// the English SEO meta (titles and descriptions stay English in every
// language) and, per tip, the Finnish example phrases (rendered with
// lang="fi"). The visible guide text (heading, intro, tip titles and
// explanations) lives in the `guides` dictionary under
// t.guides.taskTypes[category], keyed by each tip's `id`.

import type { TaskCategory } from "@/lib/speaking-tasks";

export interface TaskTypeGuide {
  /** <title> for the hub page. */
  metaTitle: string;
  /** Meta description for the hub page. */
  metaDescription: string;
  /**
   * The tips in display order. `id` is the key of the tip's title and text in
   * t.guides.taskTypes[category].tips; `phrases` are Finnish examples.
   */
  tips: { id: string; phrases?: string[] }[];
}

export const TASK_TYPE_GUIDES: Record<TaskCategory, TaskTypeGuide> = {
  kerronta: {
    metaTitle: "YKI Kerronta Speaking Tasks – Narration Practice",
    metaDescription:
      "Practice YKI kerronta (narration) speaking tasks: talk about your home, work, hobbies, travel and more. Record your answer and get an AI rating on the YKI 1–6 scale.",
    tips: [
      { id: "shape", phrases: ["Haluaisin kertoa…", "Ensin…", "Sen jälkeen…", "Lopuksi…"] },
      { id: "outline" },
      { id: "connect", phrases: ["koska", "mutta", "siksi", "esimerkiksi", "kun"] },
      { id: "tenses" },
    ],
  },
  mielipide: {
    metaTitle: "YKI Mielipide Speaking Tasks – Opinion Practice",
    metaDescription:
      "Practice YKI mielipide (opinion) speaking tasks: give and justify your opinion on everyday and social topics. Record your answer and get an AI rating on the YKI 1–6 scale.",
    tips: [
      { id: "opinionFirst", phrases: ["Minun mielestäni…", "Olen sitä mieltä, että…", "Ajattelen, että…"] },
      { id: "reasons", phrases: ["koska", "esimerkiksi", "lisäksi", "tärkein syy on…"] },
      { id: "otherSide", phrases: ["Toisaalta…", "Jotkut ajattelevat, että…, mutta…"] },
      { id: "conclusion", phrases: ["Siksi ajattelen, että…", "Kaiken kaikkiaan…"] },
    ],
  },
  tilanne: {
    metaTitle: "YKI Tilanne Speaking Tasks – Situation Practice",
    metaDescription:
      "Practice YKI tilanne (situation) speaking tasks: react quickly in short everyday situations at the shop, doctor, work and with friends. Get an AI rating on the YKI 1–6 scale.",
    tips: [
      { id: "act" },
      { id: "brief" },
      { id: "politeness", phrases: ["Voisitteko…?", "Saisinko…?", "Anteeksi, että häiritsen, mutta…"] },
      { id: "startNow", phrases: ["Hei!", "Voi ei!", "Kiitos paljon!"] },
    ],
  },
  puhelu: {
    metaTitle: "YKI Puhelu Speaking Tasks – Phone Call Practice",
    metaDescription:
      "Practice YKI puhelu (phone call) speaking tasks: book, ask, complain and arrange things in a simulated call. Record your answer and get an AI rating on the YKI 1–6 scale.",
    tips: [
      { id: "open", phrases: ["Hei, täällä on…", "Soitan, koska…", "Haluaisin kysyä…"] },
      { id: "coverAll" },
      { id: "questions", phrases: ["Paljonko se maksaa?", "Onko teillä…?", "Sopiiko, jos…?"] },
      { id: "close", phrases: ["Selvä, kiitos paljon!", "Kuulemiin!"] },
    ],
  },
};
