// English source for the `guides` namespace: the task-type hubs, the tips and
// related tasks under each task, the overview on /speaking and the long-form
// YKI speaking test guide. Server-only. Other languages must match its shape.
//
// Conventions:
// - <fi>…</fi> wraps Finnish words; the page renders them with lang="fi".
//   Keep the Finnish inside unchanged.
// - {label} is the Finnish task-type name (Kerronta, …), {type} the translated
//   one from common.categories, lower-cased.
// - Finnish example phrases are not here: they live in src/lib/task-guides.ts.

import { pluralForms } from "../../i18n";

const en = {
  /** Seconds after a number, as in "30 s". */
  seconds: "{n} s",

  /** Guide copy per task type. Tip keys match the ids in src/lib/task-guides.ts. */
  taskTypes: {
    kerronta: {
      /** H1 on the hub page after the Finnish name ("Kerronta: narration tasks"). Lower-cased there. */
      heading: "Narration tasks",
      intro:
        "In a kerronta task you talk on your own about a familiar topic, such as your home, a hobby, a trip or an important person. You get time to think, then speak continuously while the exam records you.",
      tips: {
        shape: {
          title: "Give it a clear shape",
          text: "Open with one sentence that names the topic, cover two or three points with details, and finish with a short closing sentence.",
        },
        outline: {
          title: "Use the guiding questions as your outline",
          text: "The hints under the task are what the rater expects to hear. Answer each one, in order, and you will rarely run out of things to say.",
        },
        connect: {
          title: "Connect your sentences",
          text: "Linking words make your speech sound fluent and show intermediate-level structure.",
        },
        tenses: {
          title: "Mind your tenses",
          text: "Stories about the past need the past tense (imperfekti). Mixing present and past tense is one of the most common narration mistakes.",
        },
      },
    },
    mielipide: {
      heading: "Opinion tasks",
      intro:
        "In a mielipide task you state your opinion on a topic and justify it, for example remote work, phones at school or city versus countryside living. The rater listens for a clear view backed by reasons.",
      tips: {
        opinionFirst: {
          title: "Say what you think first",
          text: "State your opinion in the first sentence so the rater knows where you stand.",
        },
        reasons: {
          title: "Give two or three reasons",
          text: "Back each reason with a short example from everyday life. Reasons and examples are what move an answer from level 3 to level 4.",
        },
        otherSide: {
          title: "Show the other side",
          text: "Briefly acknowledging a different view shows a wider range of language.",
        },
        conclusion: {
          title: "Finish with a conclusion",
          text: "Round off by repeating your view in one sentence.",
        },
      },
    },
    tilanne: {
      heading: "Situation tasks",
      intro:
        "In a tilanne task you hear a short everyday situation and respond as if you were really there: asking for help at the pharmacy, apologising to a neighbour, or answering a friend. Thinking and speaking times are short, so you need a quick, natural reply.",
      tips: {
        act: {
          title: "Act, don't describe",
          text: "Speak to the person in the situation, not about it. Say what you would actually say.",
        },
        brief: {
          title: "Be brief and complete",
          text: "Two or three sentences are usually enough, but they must do what the task asks: request, complain, apologise, thank or suggest.",
        },
        politeness: {
          title: "Match the politeness",
          text: "With strangers and in services, polite conditional forms sound natural and show good command of Finnish.",
        },
        startNow: {
          title: "Start straight away",
          text: "Recording starts when thinking time ends. Begin with a greeting or a reaction word to buy a second without silence.",
        },
      },
    },
    puhelu: {
      heading: "Phone call tasks",
      intro:
        "In a puhelu task you handle an errand in a simulated phone call: booking a venue, asking about a product, or arranging a meeting. The task lists what you must cover, and the rater checks that every point is there.",
      tips: {
        open: {
          title: "Open like a real call",
          text: "Greet, say who you are and why you are calling in the first few seconds.",
        },
        coverAll: {
          title: "Cover every point in the task",
          text: "Turn each instruction into one sentence or question, in the same order. Missing a point costs more than a small grammar mistake.",
        },
        questions: {
          title: "Ask real questions",
          text: "Questions show you can manage an interaction, not only a monologue.",
        },
        close: {
          title: "Close politely",
          text: "Summarise what you agreed and end the call.",
        },
      },
    },
  },

  /** "How to answer" section under the practice UI on hub and task pages. */
  tips: {
    /** {label}: Finnish task-type name. */
    heading: "How to answer a {label} task",
    newToExam: "New to the exam? Read the <link>guide to the YKI speaking test</link>.",
  },

  /** "More tasks" section on a task page. */
  related: {
    heading: "More {label} tasks",
    /** {type}: translated task-type name, lower-cased; {label}: Finnish name. */
    all: pluralForms({ one: "{n} {type} task", other: "All {n} {type} tasks" }),
  },

  /** Task-type hub page (/speaking/kerronta etc.). */
  hub: {
    breadcrumbHome: "YKI speaking",
    breadcrumbTaskType: "Task type",
    tasks: "Tasks",
    thinkingTime: "Thinking time",
    speakingTime: "Speaking time",
    /** {title}: the Finnish task title. */
    startWith: "Start with “{title}”",
    browseAll: pluralForms({ one: "Browse {n} task", other: "Browse all {n} tasks" }),
  },

  /** The overview sections under the practice app on /speaking. */
  speaking: {
    taskTypes: {
      heading: "The four YKI speaking task types",
      intro:
        "The intermediate (<fi>keskitaso</fi>) YKI speaking test is recorded in a language studio, with no live partner. Every task here follows one of its four task types and uses the exam’s own thinking and speaking times. <link>Read the full guide</link>.",
      /** {prep}: seconds; {speak}: m:ss. */
      meta: pluralForms({
        one: "{n} task · thinking {prep} s · speaking {speak}",
        other: "{n} tasks · thinking {prep} s · speaking {speak}",
      }),
    },
    plans: {
      heading: "Free to start, Pro when you’re getting ready",
      intro:
        "Try it without an account. When the exam gets close, Pro gives you unlimited practice and shows exactly which mistakes to work on.",
      free: {
        name: "Free",
        price: "€0",
        /** {summary}: freeSummary below; {anon}: answers without an account. */
        answers: "{summary} (the first {anon} without an account)",
        feedback: "Your YKI level, the first 3 corrections and tips",
        timings: "Every task type, with the exam's own timings",
      },
      pro: {
        /** {n}: monthly price in euros. */
        price: "€{n}",
        /** {yearly}: yearly price in euros. */
        per: "/ month, or €{yearly} a year",
        unlimited: "Unlimited rated answers",
        corrections: "Every correction, and your own answer polished",
        stats: "Statistics: your most common mistakes, skills and level over time",
        mockExams: "Full mock exams with an overall level",
        cta: "See Pro",
      },
    },
  },

  /** How many free rated answers you get, by the free plan's period. */
  freeSummary: {
    total: pluralForms({ one: "{n} free rated answer", other: "{n} free rated answers" }),
    week: pluralForms({ one: "{n} free rated answer a week", other: "{n} free rated answers a week" }),
    day: pluralForms({ one: "{n} free rated answer a day", other: "{n} free rated answers a day" }),
  },

  /** The long-form guide at /yki-speaking-test. */
  yki: {
    /** {date}: month and year. */
    updated: "Guide · Updated {date}",
    title: "The YKI speaking test, explained",
    lead: "Everything you need to know about the speaking part of the intermediate YKI test (<fi>puhumisen osakoe</fi>): what the tasks look like, how long you get, how it is scored, and how to prepare.",
    what: {
      heading: "What the speaking test is",
      p1: "YKI (<fi>Yleinen kielitutkinto</fi>, the National Certificates of Language Proficiency) is Finland’s state language test for adults. It has four subtests (speaking, listening comprehension, writing and reading comprehension) and each one gets its own level.",
      p2: "At the intermediate level (<fi>keskitaso</fi>) the speaking test is taken in a language studio. You hear and read each task, get a short time to think, and your answer is recorded. There is nobody to talk to, so you have to keep going on your own, which is exactly what makes practising out loud so useful.",
    },
    tasks: {
      heading: "The four task types",
      intro: "Times below are typical for each task type, based on the official example tasks.",
      thinking: "Thinking {prep} s",
      speaking: "Speaking {speak}",
      link: pluralForms({ one: "{n} practice task and tips", other: "{n} practice tasks and tips" }),
    },
    levels: {
      heading: "How the levels work",
      intro:
        "YKI uses a six-level scale, grouped into three test levels. In the intermediate test each subtest is rated 3 or 4; if your performance is below level 3, that subtest is not passed. The YKI levels line up roughly with the European CEFR scale.",
      colTestLevel: "Test level",
      colYkiLevels: "YKI levels",
      colCefr: "About CEFR",
      outro:
        "Raters judge how well you complete each task, how fluently and understandably you speak, and the range and accuracy of your vocabulary and grammar. A level 4 answer typically covers everything the task asks, links ideas with reasons and examples, and keeps going without long pauses.",
    },
    citizenship: {
      heading: "YKI and Finnish citizenship",
      body: "Finnish citizenship requires at least satisfactory (level 3) skills in Finnish or Swedish, and an intermediate YKI certificate is the usual way to prove it. The Finnish Immigration Service decides which subtest results count, and the rules have changed over time, so check <link>Migri’s language skills requirement</link> before you book a test.",
    },
    prepare: {
      heading: "How to prepare",
      /** <b>…</b> is the bold lead-in. */
      aloud:
        "<b>Practise out loud, against the clock.</b> Thinking an answer through is not the same as saying it. Use the real thinking and speaking times so the exam pace feels normal.",
      frames:
        "<b>Learn a few frames for each task type.</b> Openers like <fi>“Minun mielestäni…”</fi> or <fi>“Soitan, koska…”</fi> give you a confident start.",
      fix: "<b>Listen back and fix one thing at a time.</b> Most learners repeat the same few mistakes, often cases after verbs and past tense forms. Fixing those raises your level faster than learning new words.",
      /** {count}: number of practice tasks. */
      range:
        "<b>Cover the whole topic range.</b> The exam draws on everyday domains: home, work, studies, health, services, travel, free time and the environment. {count} practice tasks here span all of them.",
      cta: "Start practising",
    },
    faq: {
      heading: "Frequently asked questions",
      /** One entry of {timings} in the timing answer. {type} is lower-cased. */
      timingItem: "{label} ({type}): about {prep} seconds to think and {speak} to speak",
      /** Joins the timingItem entries. */
      timingSeparator: "; ",
      items: {
        what: {
          q: "What is the YKI test?",
          a: "YKI (Yleinen kielitutkinto, the National Certificates of Language Proficiency) is the Finnish state language test for adults, run by the Finnish National Agency for Education (Opetushallitus). It is offered at three levels (basic, intermediate and advanced) and has four subtests: speaking, listening comprehension, writing and reading comprehension. Each subtest gets its own level.",
        },
        happens: {
          q: "What happens in the YKI speaking test?",
          a: "At the intermediate level you take the speaking test alone in a language studio. You hear and read short tasks, get a moment to think, and your spoken answers are recorded. There is no live conversation partner. The tasks are narration (kerronta), giving an opinion (mielipide), reacting to everyday situations (tilanne) and simulated dialogues such as phone calls (puhelu).",
        },
        scored: {
          q: "How is the YKI speaking test scored?",
          a: "Trained raters listen to your recordings afterwards and give the speaking subtest a level on the 1–6 scale. In the intermediate test the result is level 3 or 4; below 3 the subtest is not passed. Raters look at how well you complete each task, how fluently and understandably you speak, and the range and accuracy of your vocabulary and grammar.",
        },
        citizenship: {
          q: "What YKI level do I need for Finnish citizenship?",
          a: "Finnish citizenship requires at least satisfactory (level 3) skills in Finnish or Swedish, and an intermediate YKI certificate is the usual way to prove it. The Finnish Immigration Service (Migri) decides which subtest results count, and its rules have changed over time, so check Migri’s language skills requirement page before you book a test.",
        },
        timing: {
          q: "How long do I have to think and speak in each task?",
          /** {timings}: the timingItem entries joined. */
          a: "It depends on the task type. Based on the official example tasks: {timings}. Situation tasks are deliberately short, so practise answering straight away.",
        },
        accuracy: {
          q: "How accurate is the AI rating?",
          a: "The AI rating is an estimate based on the YKI level descriptions, not an official result. It is most useful for practice: seeing your recurring grammar mistakes, hearing what a polished version of your own answer sounds like, and tracking whether you are moving from level 3 towards level 4.",
        },
        free: {
          /** {site}: the site name. */
          q: "Is {site} free?",
          /** {summary}: freeSummary; {anon}: answers without an account; prices in euros. */
          a: "You can start for free: you get {summary}, the first {anon} with no account needed. Pro gives you unlimited rated answers, full feedback, statistics and mock exams for €{monthly} a month or €{yearly} a year. Your recordings are stored only in your own browser. If you sign in, your transcripts and feedback are also saved to your account so you can review them on any device.",
        },
      },
    },
    /** Footer. Each tag is a link to an official page. */
    sources:
      "Official sources: <oph>Finnish National Agency for Education (YKI)</oph>, <results>YKI results</results>, <examples>example tasks (University of Jyväskylä)</examples>. {site} is an independent practice tool and is not affiliated with the YKI test.",
  },
};

export default en;
