// English source for the `feedback` namespace: the speaking-practice result
// (FeedbackView) and the practice history. Other languages must match its shape.
// The AI feedback itself is Finnish and never goes through this file.

import { pluralForms } from "../../i18n";

const en = {
  view: {
    estimatedLevel: "Estimated level",
    meetsIntermediate: "Meets the intermediate level",
    belowIntermediate: "Below the intermediate level",
    yourRecording: "Your recording",
    wentWell: "What went well",
    improveNext: "What to improve next",
    polishedHeading: "Your answer, polished",
    polishedIntro:
      "Same content and style, with the language lifted to YKI level 4. Changed words are underlined.",
    noPolished: "A polished version wasn't generated for this answer. Your transcript is below.",
    whatYouSaid: "What you said",
    polished: "Polished",
    corrections: "Corrections",
    /** Screen-reader text for the arrow between the original and the corrected words. */
    becomes: "becomes",
    modelAnswer: "Model answer",
    modelAnswerIntro: "A fresh example answer at the intermediate level.",
    /** Accessible name of the 1–6 level scale. */
    levelScale: "Level {level} on a scale of 1 to 6",
  },
  /** Pro prompts laid over the blurred, locked parts of the feedback. */
  lock: {
    polishedTitle: "See your answer polished",
    polishedBody: "Pro rewrites your own answer at YKI level 4 and underlines every change.",
    moreCorrections: pluralForms({
      one: "{n} more correction",
      other: "{n} more corrections",
    }),
    correctionsBody: "Pro shows every correction, with what to say instead and why.",
    getPro: "Get Pro",
    /** {price} is the monthly price in euros, e.g. 3. */
    fromPrice: "From €{price}/month.",
  },
  /** Leave one answer out of the statistics, or put it back (result screen and history). */
  statsToggle: {
    exclude: "Don't include in statistics",
    include: "Include in statistics",
    excludedNote: "This answer isn't included in your statistics.",
    /** Tag on a history row that isn't counted. */
    excludedBadge: "Not in statistics",
    error: "This change couldn't be saved. Check your connection and try again.",
  },
  history: {
    eyebrow: "History",
    title: "Your practice sessions",
    intro: "Listen to your recordings again and review every correction.",
    introSignedIn:
      "Listen to your recordings again and review every correction. Your feedback is saved to your account and follows you to any device. Recordings stay on the device you made them on.",
    introSignedOut:
      "Listen to your recordings again and review every correction. Sessions are stored only in this browser. Sign in to keep them on your account and see them on any device.",
    seeStats: "See your statistics",
    loadError: "Your saved sessions couldn't be loaded.",
    openError: "This session couldn't be loaded. Check your connection and try again.",
    deleteError: "This session couldn't be deleted. Check your connection and try again.",
    confirmDelete: "Delete this practice session permanently?",
    emptyTitle: "No sessions yet",
    emptyBody: "Finish a speaking task and your recording, level and corrections will appear here.",
    startPracticing: "Start practicing",
    stats: {
      sessions: "Sessions",
      averageLevel: "Average level",
      bestLevel: "Best level",
      timeSpeaking: "Time speaking",
    },
    belowIntermediate: "Below intermediate",
    /** Accessible name of a row's delete button. {title} is the Finnish task title. */
    deleteSessionNamed: "Delete session: {title}",
    delete: "Delete",
    allSessions: "All sessions",
    recordingUnavailable:
      "The recording isn’t available here. Recordings stay on the device you made them on.",
    deleteSession: "Delete session",
    practiceNew: "Practice a new task",
  },
};

export default en;
