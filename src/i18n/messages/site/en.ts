// English source for the `site` namespace: header, footer, account menu,
// sign-in, pricing, the free-plan notices, the cookie banner and the legal
// pages' chrome. Other languages must match its shape.
//
// Keys under `free`, `limit`, `usage.out`, `usage.left` and
// `pricing.featureUnlimited` are keyed by how often the free allowance resets
// (FREE_PLAN.period in src/lib/site.ts): "total" never resets, "week" and
// "day" reset weekly or daily.

import { pluralForms } from "../../i18n";

const en = {
  header: {
    /** Accessible name of the main navigation. */
    mainNav: "Main",
    nav: {
      practice: "Practice",
      guide: "Guide",
      mockExam: "Mock exam",
      history: "History",
      stats: "Stats",
    },
  },
  footer: {
    /** {name} is the brand name. */
    tagline: "{name} — practice for the YKI intermediate speaking test.",
    privacyNote: "Recordings stay in this browser. Sign in to keep your feedback on any device.",
    taskTypes: "Task types",
    more: "More",
    guide: "YKI speaking test guide",
    pricing: "Pricing",
    privacy: "Privacy",
    terms: "Terms",
  },
  account: {
    signIn: "Sign in",
    /** Accessible name of the avatar button. */
    menu: "Account menu",
    /** Shown when the account has no name. */
    signedIn: "Signed in",
    planBilling: "Plan & billing",
    upgrade: "Upgrade to Pro",
    /** {price} is the monthly Pro price in euros. */
    fromPrice: "from €{price}/mo",
    statistics: "Statistics",
    mockExam: "Mock exam",
    signOut: "Sign out",
  },
  consent: {
    /** Accessible name of the cookie banner. */
    region: "Cookie consent",
    /** <link> goes to the privacy policy's cookie section. */
    body: "May we use Google Ads cookies to see which of our ads lead to Pro sign-ups? They are not needed for the app to work. <link>Privacy policy</link>",
    decline: "Decline",
    accept: "Accept",
    settings: "Cookie settings",
  },
  signIn: {
    titleCheckout: "Sign in to get Pro",
    title: "Save your progress",
    leadCheckout: "Pro is tied to your account. Checkout opens as soon as you're signed in.",
    /** {summary} is free.summary, e.g. "5 free rated answers". */
    lead: "Free. Your results are kept on any device, and you get {summary}.",
    noPassword: "Use your existing account, no new password needed.",
    error: "Sign-in didn’t complete. Please try again.",
    /** {provider} is Google or GitHub. */
    continueWith: "Continue with {provider}",
    redirecting: "Redirecting…",
    /** Only seen on a misconfigured server. {id}, {secret}, {env} are code. */
    noProviders: "No sign-in providers are configured yet. Add {id} and {secret} to {env}.",
  },
  /** The free allowance as a phrase, e.g. "5 free rated answers". */
  free: {
    total: pluralForms({ one: "{n} free rated answer", other: "{n} free rated answers" }),
    week: pluralForms({ one: "{n} free rated answer a week", other: "{n} free rated answers a week" }),
    day: pluralForms({ one: "{n} free rated answer a day", other: "{n} free rated answers a day" }),
  },
  /** Why a practice can't start: out of free answers. */
  limit: {
    /** {n}: answers without an account; {more}: extra answers after signing in. */
    signedOut: pluralForms({
      one: "You've used the {n} answer you can get without an account. Sign in (it's free) to get {more} more and save your results.",
      other:
        "You've used the {n} answers you can get without an account. Sign in (it's free) to get {more} more and save your results.",
    }),
    /** {n}: free answers; {price}: monthly Pro price. */
    signedIn: {
      total: pluralForms({
        one: "You've used your {n} free rated answer. Go unlimited with Pro from €{price}/month.",
        other: "You've used your {n} free rated answers. Go unlimited with Pro from €{price}/month.",
      }),
      week: pluralForms({
        one: "You've used your {n} free rated answer a week. Go unlimited with Pro from €{price}/month, or come back next week.",
        other:
          "You've used your {n} free rated answers a week. Go unlimited with Pro from €{price}/month, or come back next week.",
      }),
      day: pluralForms({
        one: "You've used your {n} free rated answer a day. Go unlimited with Pro from €{price}/month, or come back tomorrow.",
        other:
          "You've used your {n} free rated answers a day. Go unlimited with Pro from €{price}/month, or come back tomorrow.",
      }),
    },
  },
  /** The free-plan notice on the practice page. {n} is the limit. */
  usage: {
    /** Signed out, none left. {extra}: answers a free account adds; {price}: monthly Pro price. */
    anonOut: pluralForms({
      one: "You’ve used the {n} answer you get without an account. <signin>Sign in free</signin> to get {extra} more and keep your results, or <pro>go unlimited with Pro</pro> from €{price}/month.",
      other:
        "You’ve used the {n} answers you get without an account. <signin>Sign in free</signin> to get {extra} more and keep your results, or <pro>go unlimited with Pro</pro> from €{price}/month.",
    }),
    /** Signed out, some left. {remaining} of {n}. */
    anonLeft: pluralForms({
      one: "{remaining} of {n} free answer left without an account. <signin>Sign in</signin> for {extra} more, or <pro>go unlimited with Pro</pro> from €{price}/month.",
      other:
        "{remaining} of {n} free answers left without an account. <signin>Sign in</signin> for {extra} more, or <pro>go unlimited with Pro</pro> from €{price}/month.",
    }),
    /** Signed in, none left. */
    out: {
      total: pluralForms({
        one: "You’ve used your {n} free rated answer. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
        other:
          "You’ve used your {n} free rated answers. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
      }),
      week: pluralForms({
        one: "You’ve used your {n} free rated answer this week. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
        other:
          "You’ve used your {n} free rated answers this week. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
      }),
      day: pluralForms({
        one: "You’ve used your {n} free rated answer today. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
        other:
          "You’ve used your {n} free rated answers today. <pro>Go unlimited with Pro</pro> from €{price}/month: every answer rated, full feedback, statistics and mock exams.",
      }),
    },
    /** Signed in, some left. {remaining} of {n}. */
    left: {
      total: pluralForms({
        one: "{remaining} of {n} free rated answer left. <pro>Go unlimited</pro> from €{price}/month.",
        other: "{remaining} of {n} free rated answers left. <pro>Go unlimited</pro> from €{price}/month.",
      }),
      week: pluralForms({
        one: "{remaining} of {n} free rated answer left this week. <pro>Go unlimited</pro> from €{price}/month.",
        other: "{remaining} of {n} free rated answers left this week. <pro>Go unlimited</pro> from €{price}/month.",
      }),
      day: pluralForms({
        one: "{remaining} of {n} free rated answer left today. <pro>Go unlimited</pro> from €{price}/month.",
        other: "{remaining} of {n} free rated answers left today. <pro>Go unlimited</pro> from €{price}/month.",
      }),
    },
  },
  /** Under a rated answer on the free plan. */
  upsell: {
    label: "Save your result",
    title: "This result is only stored in this browser.",
    body: "Sign in free to keep it on your account and see it on any device.",
    /** {n}: extra rated answers a free account adds. */
    bodyExtra: pluralForms({
      one: "Sign in free to keep it on your account and see it on any device, and get {n} more rated answer.",
      other: "Sign in free to keep it on your account and see it on any device, and get {n} more rated answers.",
    }),
    cta: "Sign in to save",
  },
  pricing: {
    title: "Practise for YKI with Pro",
    lead: "One plan, three ways to pay. Same features every way.",
    /** {summary}: free.summary; {anon}: answers without an account. */
    freePlan: "Free plan: {summary} (the first {anon} without an account), with part of the feedback.",
    /** Only seen on a misconfigured server. {key}, {secret}, {env} are code. */
    billingMissing: "Billing isn’t configured yet. Add {key} and {secret} to {env}.",
    monthly: {
      title: "Pro · Monthly",
      per: "/ month",
      note: "Cancel any time.",
      cta: "Get Pro monthly",
    },
    yearly: {
      title: "Pro · Yearly",
      per: "/ year",
      /** {price}: the yearly price per month, e.g. 2.08. */
      note: "€{price} a month — about 30% less than monthly.",
      badge: "Best value",
      cta: "Get Pro yearly",
    },
    /** First feature. {n}: free answers. */
    featureUnlimited: {
      total: "Unlimited AI-rated answers (the free plan has {n})",
      week: "Unlimited AI-rated answers (the free plan has {n} a week)",
      day: "Unlimited AI-rated answers (the free plan has {n} a day)",
    },
    features: [
      "Full feedback: every correction and your answer polished",
      "YKI level, corrections and a model answer every time",
      "Practise every task type, as often as you like",
      "Progress statistics: mistake types, skills and levels per task type",
      "Full mock exams in the real test's format, with an overall level",
    ],
    currentManage: "Current plan · Manage",
    switchInBilling: "Switch in billing settings",
    openingCheckout: "Opening checkout…",
    checkoutError: "Couldn't start checkout. Please try again.",
    billingError: "Couldn't open billing. Please try again.",
    footSignedIn: "Prices include VAT. Payments are handled securely by Stripe.",
    footSignedOut:
      "You'll sign in first (one click with Google) so Pro is tied to your account. Prices include VAT. Payments are handled securely by Stripe.",
  },
  /** The one-off YKI Prep Pass card (the name stays in English). */
  prepPass: {
    /** {n}: days of Pro. */
    once: pluralForms({ one: "once · {n} day of Pro", other: "once · {n} days of Pro" }),
    /** {date}: when the running pass ends; {n}: days another pass adds. */
    runsUntil: pluralForms({
      one: "Your pass runs until {date}. Another one adds {n} day after that.",
      other: "Your pass runs until {date}. Another one adds {n} days after that.",
    }),
    pitch: "Everything in Pro for your exam run-up. Pay once with card or MobilePay. It doesn't renew.",
    buy: "Get the pass",
    buyAnother: "Add another pass",
  },
};

export default en;
