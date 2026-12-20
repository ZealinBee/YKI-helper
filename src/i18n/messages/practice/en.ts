// English source for the `practice` namespace (the task browser and the
// recorder in src/components/SpeakingPractice.tsx, and the audio player).
// Other languages must match its shape.

import { pluralForms } from "../../i18n";

const en = {
  hero: {
    eyebrow: "YKI · Intermediate level 3–4",
    lead: "Practice the speaking section of the YKI test. AI rates your answer on the 1–6 scale and tells you what to improve.",
    startRandom: "Start a random task",
    browseAll: "Browse all tasks",
    /**
     * {n}: free rated answers, {anon}: how many work without an account,
     * {price}: Pro monthly price in euros. <pro>…</pro> links to the pricing page.
     */
    free: pluralForms({
      one: "Free: {n} free rated answer, the first {anon} without an account. <pro>Pro</pro> is unlimited from €{price}/month, with full feedback, statistics and mock exams.",
      other:
        "Free: {n} free rated answers, the first {anon} without an account. <pro>Pro</pro> is unlimited from €{price}/month, with full feedback, statistics and mock exams.",
    }),
    steps: [
      {
        title: "Choose a task",
        text: "Narration, opinion, situation or phone call: the four task types of the YKI speaking test.",
      },
      {
        title: "Record your answer",
        text: "Take the thinking time if you like, then speak. Timings follow the real exam.",
      },
      {
        title: "Get your level",
        text: "A level from 1 to 6, sentence-level corrections, a polished version of your answer and tips.",
      },
    ],
  },
  /** The static example result beside the hero. */
  sample: {
    label: "Example of an AI rating",
    title: "Example result",
    level: "Estimated level",
    meets: "Meets the intermediate level",
    correction: "Correction",
  },
  browser: {
    heading: "Tasks",
    count: pluralForms({
      one: "{n} exam-style topic in four task types.",
      other: "{n} exam-style topics in four task types.",
    }),
    completed: "Completed",
    tabsLabel: "Task type",
    /** {prep}: seconds, {speak}: m:ss. */
    timing: "Thinking time {prep} s, speaking time {speak}.",
    /** {category}: the Finnish task-type name, e.g. Kerronta. */
    howTo: "How to answer {category} tasks",
    search: "Search topics",
    hideCompleted: "Hide completed",
    randomTopic: "Random topic",
    noMatch: "No topics match your search.",
    noMatchHint: "Try another word, or clear the search.",
    allDone: "You've completed every topic here.",
    allDoneHint: "Turn off “Hide completed” to practice them again.",
  },
  task: {
    completed: "Completed",
    /** Accessible name of the done checkbox in the task list. {title} is Finnish. */
    completedAria: "Completed: {title}",
    markDone: "Mark as completed",
    markNotDone: "Mark as not completed",
    /** Back link. {category}: the Finnish task-type name. */
    allTasks: "All {category} tasks",
    ideas: "Ideas to cover",
    thinkingTime: "Thinking time",
    speakingTime: "Speaking time",
    seconds: pluralForms({ one: "{n} second", other: "{n} seconds" }),
    /** {time}: m:ss. */
    about: "about {time}",
  },
  notes: {
    label: "Your notes",
    clear: "Clear",
    placeholder: "Jot down keywords and phrases to use. They stay here while you speak.",
  },
  steps: {
    label: "Progress",
    prepare: "Prepare",
    speak: "Speak",
    feedback: "Feedback",
    /** {n}: step number, {label}: step name. */
    item: "{n}. {label}",
  },
  recorder: {
    label: "Recorder",
    recording: "Recording",
    pastTime: "Past the suggested time",
    /** Under the count-up. {time}: m:ss. */
    ofAbout: "of about {time}",
    analysing: "Analysing",
    moment: "This takes a moment",
    transcribing: "Transcribing your speech",
    rating: "Rating your answer",
    startSpeaking: "Start speaking",
    /** {n}: seconds. */
    takeThinking: "Take thinking time ({n} s)",
    /** {br} is a line break on wide screens; put it where a break reads well, or leave it out. */
    examNote: "In the exam, recording starts automatically{br} when the thinking time ends.",
    startNow: "Start speaking now",
    autoStart: "Recording starts automatically at 0:00.",
    stop: "Stop and get feedback",
    speakNaturally: "Speak naturally. Small mistakes are fine.",
  },
  /** The sticky bottom bar on phones. */
  mobile: {
    thinkAria: pluralForms({
      one: "Take thinking time ({n} second)",
      other: "Take thinking time ({n} seconds)",
    }),
    /** Short button label. {n}: seconds. */
    think: "Think {n} s",
    thinking: "Thinking",
    startNow: "Start now",
  },
  result: {
    tryAgain: "Try again",
    nextTask: "Next task",
    savedHistory: "Saved to your history.",
    savedBrowser: "Saved in this browser.",
  },
  errors: {
    microphone:
      "Couldn't use the microphone. Allow microphone access in your browser and try again.",
    silence: "We didn't hear anything. Check your microphone and try again.",
    tooLong: "The recording is too long. Please keep your answer to a few minutes.",
    network: "Couldn't reach the speech recognition service. Check your connection and try again.",
    transcribeLimit: "You've reached today's limit for recordings. Please come back tomorrow.",
  },
  /** Playback of the learner's own recording. */
  player: {
    label: "Your recording",
    play: "Play",
    pause: "Pause",
    seek: "Seek",
    /** Screen-reader value of the scrubber. {current} and {total}: m:ss. */
    position: "{current} of {total}",
    speed: "Playback speed",
    /** {speed}: e.g. 0.75. */
    speedAria: "Playback speed {speed}×",
  },
};

export default en;
