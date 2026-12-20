// English source for the `mockExam` namespace. Other languages must match its shape.
// The Finnish part names (Kertominen, Keskustelut, …) stay Finnish and are not here.

import { pluralForms } from "../../i18n";

const en = {
  /** Eyebrow on the locked page and the exam intro. "Pro" stays untranslated. */
  label: "Mock exam · Pro",
  /** The four parts of the exam, keyed by task type. */
  sections: {
    kerronta: {
      name: "Narration",
      /** The name inside a sentence ("Your strongest part was Kertominen (narration)"). */
      inSentence: "narration",
      description: "Talk about a familiar topic on your own.",
    },
    puhelu: {
      name: "Conversations",
      inSentence: "conversations",
      description: "Two simulated conversations, such as phone calls to sort out an errand.",
    },
    tilanne: {
      name: "Situations",
      inSentence: "situations",
      description: "React quickly to short everyday situations, about half a minute each.",
    },
    mielipide: {
      name: "Opinion",
      inSentence: "opinion",
      description: "Give your opinion on a topic and justify it.",
    },
  },
  format: {
    heading: "The format",
    taskCount: pluralForms({ one: "{n} task", other: "{n} tasks" }),
    /** Which task numbers a part covers. */
    taskSingle: "Task {n}",
    taskRange: "Tasks {first}–{last}",
    /** {prep} and {speak} are filled from `seconds` / `minutes`. */
    timing: "{prep} to think, {speak} to speak",
    seconds: "{n} s",
    /** {n} may be "1½". */
    minutes: "{n} min",
    /** For parts with several tasks: the timing of each one. */
    each: "Each: {timing}",
    /** Screen readers only. */
    totalMinutes: pluralForms({
      one: "({n} minute in total)",
      other: "({n} minutes in total)",
    }),
    summary:
      "{count} tasks, about {minutes} minutes of thinking and speaking. The order follows the intermediate speaking test.",
  },
  /** The page Free users see instead of the exam. */
  locked: {
    title: "Rehearse the whole speaking test",
    lead: "The mock exam runs all four parts of the intermediate speaking test back to back, timed like the real thing, and ends with an overall level from 1 to 6 and full feedback on every answer. It takes about {minutes} minutes and is part of Pro.",
    getPro: "Get Pro",
    practiseSingle: "Practise single tasks",
    priceFrom: "Pro from €{price}/month.",
    alreadyPro: "Already Pro? <link>Sign in</link>",
  },
  intro: {
    title: "Take the speaking test, start to finish",
    lead: "All four parts of the intermediate speaking test in one sitting, with new tasks every time. At the end you get an overall level and full feedback on every answer.",
    beforeHeading: "Before you start",
    tips: {
      quiet:
        "Set aside about {minutes} minutes somewhere quiet. There's no pause button, just like the real test.",
      automatic:
        "Recording starts on its own when the thinking time ends, and stops when the speaking time is up.",
      speakUp: "Say something in every task. A short answer scores better than silence.",
      background:
        "Answers are rated in the background while you carry on, so there's no waiting between tasks.",
    },
    start: "Start the mock exam",
    micNote: "Your browser will ask to use the microphone.",
    micError: "Couldn't use the microphone. Allow microphone access in your browser and try again.",
  },
  exam: {
    progress: "Mock exam · Task {n} of {total}",
    quit: "Quit exam",
    confirmQuit: "Quit the mock exam? Answers you've already given stay in your history.",
    /** Accessible name of the timer panel. */
    timer: "Timer",
    recording: "Recording",
    thinking: "Thinking time",
    stopsOnItsOwn: "Recording stops on its own when the time is up.",
    startsOnItsOwn: "Recording starts on its own at 0:00.",
    finishAndGoOn: "Finish and go on",
    finishExam: "Finish the exam",
    startNow: "Start speaking now",
    /** {name} is the Finnish part name. */
    part: "Part {part} · {name}",
    /** For parts with several tasks: which one this is. */
    partOf: "Part {part} · {name} · {index} of {count}",
  },
  results: {
    label: "Mock exam · Results",
    title: "Your speaking result",
    rating: "Rating your answers",
    progress: "{settled} of {total} answers rated. This takes a minute or so.",
    noneRated: "None of the answers could be rated. Retry them below.",
    someFailed: pluralForms({
      one: "{n} answer couldn’t be rated and is left out of the overall level. Retry below.",
      other: "{n} answers couldn’t be rated and are left out of the overall level. Retry below.",
    }),
    everyAnswer: "Every answer",
    viewHistory: "View history",
    again: "Take another mock exam",
    overall: "Overall level",
    meets: "Meets the intermediate level",
    below: "Below the intermediate level",
    solidPass: "A solid pass at the intermediate level",
    pass: "A pass at the intermediate level",
    notYet: "Not yet at the intermediate level",
    average: "Average across the four parts: {average}. Each part counts equally.",
    /**
     * {best}/{worst} are the Finnish part names, {bestName}/{worstName} the
     * `inSentence` names. A language may leave the latter out.
     */
    spread:
      "Your strongest part was {best} ({bestName}) and the one to work on is {worst} ({worstName}).",
    /** Status of one answer in the list. */
    ratingStatus: "Rating",
    noSpeech: "No speech · 1 / 6",
    notRated: "Not rated",
    silentNote: "We didn’t hear anything in this answer, so it counts as level 1.",
    retry: "Retry rating",
  },
  /** Errors from the server, by its error code. Anything else shows common.errors.generic. */
  errors: {
    freeLimit: "You've used your free rated answers. Go unlimited with Pro.",
    signInRequired:
      "You've used the answers you can get without an account. Sign in (it's free) to get more and save your results.",
    transcribeLimit: "You've reached today's limit for recordings. Please come back tomorrow.",
  },
};

export default en;
