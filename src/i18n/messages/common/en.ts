// English source for the `common` namespace: names shared across many
// screens. Other languages must match its shape.

const en = {
  /** The four YKI task types. The Finnish name (Kerronta, …) is shown beside these. */
  categories: {
    kerronta: { name: "Narration", description: "Talk about a topic on your own." },
    mielipide: { name: "Opinion", description: "Give your opinion on a topic and justify it." },
    tilanne: { name: "Situation", description: "React quickly to a short everyday situation." },
    puhelu: {
      name: "Phone call",
      description: "Handle an errand or answer questions in a simulated call.",
    },
  },
  /** Mistake groups on the feedback and statistics pages. */
  mistakes: {
    case: { name: "Noun cases", description: "Partitive, genitive, local cases and object case." },
    verb: { name: "Verb forms", description: "Tense, person, mood, passive, negation and infinitives." },
    word_form: {
      name: "Word forms",
      description: "Consonant gradation, word stems, plurals and possessive suffixes.",
    },
    agreement: {
      name: "Agreement",
      description: "Subject and verb, or adjective and noun, that don't match.",
    },
    word_order: { name: "Word order", description: "Words in an unnatural order." },
    word_choice: { name: "Word choice", description: "A wrong or unnatural word or expression." },
    structure: {
      name: "Sentence structure",
      description: "Missing or extra words, conjunctions and clauses.",
    },
    other: { name: "Other", description: "Mistakes that don't fit the other groups." },
  },
  /** The four rating criteria. */
  criteria: {
    fluency: "Fluency",
    vocabulary: "Vocabulary",
    grammar: "Grammar",
    task: "Task completion",
  },
  /** Bands of the YKI 1–6 scale. */
  bands: {
    basic: "Basic",
    intermediate: "Intermediate",
    advanced: "Advanced",
  },
  language: {
    /** Label of the language picker. */
    label: "Language",
    /** Accessible name of the header language button. */
    choose: "Choose the website language",
  },
  /** Shown at the top of Terms and Privacy in every language but English. */
  legalEnglishOnly: "This page is only available in English. The English text is the one that applies.",
  errors: {
    generic: "Something went wrong. Please try again.",
  },
};

export default en;
