// English guide copy for each YKI speaking task type, used by the task-type hub
// pages (/speaking/[category]), the task pages and the YKI speaking guide.
// Example phrases are Finnish and rendered with lang="fi".

import type { TaskCategory } from "@/lib/speaking-tasks";

export interface TaskTypeGuide {
  /** <title> for the hub page. */
  metaTitle: string;
  /** Meta description for the hub page. */
  metaDescription: string;
  /** Visible H1 after the Finnish label, e.g. "Narration tasks". */
  heading: string;
  /** One or two sentences on what the task asks of you in the exam. */
  intro: string;
  /** Concrete advice for answering this task type well. */
  tips: { title: string; text: string; phrases?: string[] }[];
}

export const TASK_TYPE_GUIDES: Record<TaskCategory, TaskTypeGuide> = {
  kerronta: {
    metaTitle: "YKI Kerronta Speaking Tasks – Narration Practice",
    metaDescription:
      "Practice YKI kerronta (narration) speaking tasks: talk about your home, work, hobbies, travel and more. Record your answer and get an AI rating on the YKI 1–6 scale.",
    heading: "Narration tasks",
    intro:
      "In a kerronta task you talk on your own about a familiar topic, such as your home, a hobby, a trip or an important person. You get time to think, then speak continuously while the exam records you.",
    tips: [
      {
        title: "Give it a clear shape",
        text: "Open with one sentence that names the topic, cover two or three points with details, and finish with a short closing sentence.",
        phrases: ["Haluaisin kertoa…", "Ensin…", "Sen jälkeen…", "Lopuksi…"],
      },
      {
        title: "Use the guiding questions as your outline",
        text: "The hints under the task are what the rater expects to hear. Answer each one, in order, and you will rarely run out of things to say.",
      },
      {
        title: "Connect your sentences",
        text: "Linking words make your speech sound fluent and show intermediate-level structure.",
        phrases: ["koska", "mutta", "siksi", "esimerkiksi", "kun"],
      },
      {
        title: "Mind your tenses",
        text: "Stories about the past need the past tense (imperfekti). Mixing present and past tense is one of the most common narration mistakes.",
      },
    ],
  },
  mielipide: {
    metaTitle: "YKI Mielipide Speaking Tasks – Opinion Practice",
    metaDescription:
      "Practice YKI mielipide (opinion) speaking tasks: give and justify your opinion on everyday and social topics. Record your answer and get an AI rating on the YKI 1–6 scale.",
    heading: "Opinion tasks",
    intro:
      "In a mielipide task you state your opinion on a topic and justify it, for example remote work, phones at school or city versus countryside living. The rater listens for a clear view backed by reasons.",
    tips: [
      {
        title: "Say what you think first",
        text: "State your opinion in the first sentence so the rater knows where you stand.",
        phrases: ["Minun mielestäni…", "Olen sitä mieltä, että…", "Ajattelen, että…"],
      },
      {
        title: "Give two or three reasons",
        text: "Back each reason with a short example from everyday life. Reasons and examples are what move an answer from level 3 to level 4.",
        phrases: ["koska", "esimerkiksi", "lisäksi", "tärkein syy on…"],
      },
      {
        title: "Show the other side",
        text: "Briefly acknowledging a different view shows a wider range of language.",
        phrases: ["Toisaalta…", "Jotkut ajattelevat, että…, mutta…"],
      },
      {
        title: "Finish with a conclusion",
        text: "Round off by repeating your view in one sentence.",
        phrases: ["Siksi ajattelen, että…", "Kaiken kaikkiaan…"],
      },
    ],
  },
  tilanne: {
    metaTitle: "YKI Tilanne Speaking Tasks – Situation Practice",
    metaDescription:
      "Practice YKI tilanne (situation) speaking tasks: react quickly in short everyday situations at the shop, doctor, work and with friends. Get an AI rating on the YKI 1–6 scale.",
    heading: "Situation tasks",
    intro:
      "In a tilanne task you hear a short everyday situation and respond as if you were really there: asking for help at the pharmacy, apologising to a neighbour, or answering a friend. Thinking and speaking times are short, so you need a quick, natural reply.",
    tips: [
      {
        title: "Act, don't describe",
        text: "Speak to the person in the situation, not about it. Say what you would actually say.",
      },
      {
        title: "Be brief and complete",
        text: "Two or three sentences are usually enough, but they must do what the task asks: request, complain, apologise, thank or suggest.",
      },
      {
        title: "Match the politeness",
        text: "With strangers and in services, polite conditional forms sound natural and show good command of Finnish.",
        phrases: ["Voisitteko…?", "Saisinko…?", "Anteeksi, että häiritsen, mutta…"],
      },
      {
        title: "Start straight away",
        text: "Recording starts when thinking time ends. Begin with a greeting or a reaction word to buy a second without silence.",
        phrases: ["Hei!", "Voi ei!", "Kiitos paljon!"],
      },
    ],
  },
  puhelu: {
    metaTitle: "YKI Puhelu Speaking Tasks – Phone Call Practice",
    metaDescription:
      "Practice YKI puhelu (phone call) speaking tasks: book, ask, complain and arrange things in a simulated call. Record your answer and get an AI rating on the YKI 1–6 scale.",
    heading: "Phone call tasks",
    intro:
      "In a puhelu task you handle an errand in a simulated phone call: booking a venue, asking about a product, or arranging a meeting. The task lists what you must cover, and the rater checks that every point is there.",
    tips: [
      {
        title: "Open like a real call",
        text: "Greet, say who you are and why you are calling in the first few seconds.",
        phrases: ["Hei, täällä on…", "Soitan, koska…", "Haluaisin kysyä…"],
      },
      {
        title: "Cover every point in the task",
        text: "Turn each instruction into one sentence or question, in the same order. Missing a point costs more than a small grammar mistake.",
      },
      {
        title: "Ask real questions",
        text: "Questions show you can manage an interaction, not only a monologue.",
        phrases: ["Paljonko se maksaa?", "Onko teillä…?", "Sopiiko, jos…?"],
      },
      {
        title: "Close politely",
        text: "Summarise what you agreed and end the call.",
        phrases: ["Selvä, kiitos paljon!", "Kuulemiin!"],
      },
    ],
  },
};
