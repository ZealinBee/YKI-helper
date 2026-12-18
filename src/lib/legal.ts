// Details shown on the Privacy Policy and Terms of Service. They identify who
// runs the service, which EU law requires.

export const LEGAL = {
  /** Registered company that runs the service. */
  operator: "TutorSwap Oy",
  /** Finnish business ID (Y-tunnus). */
  businessId: "3552891-3",
  /** Person responsible for privacy matters. */
  contactPerson: "Zhiyuan Liu",
  /** Where people send privacy requests and questions. */
  contactEmail: "zhiyuan.liu023@gmail.com",
  country: "Finland",
  /** Date the current versions took effect. */
  effectiveDate: "18 December 2026",
};

// Services that process personal data on our behalf. Keep in sync with the
// code.
export const PROCESSORS = [
  {
    name: "Vercel",
    purpose: "Hosts the website, runs the server code and counts anonymous page views.",
    location: "EU and USA",
  },
  {
    name: "Neon",
    purpose: "Database that stores your account, saved transcripts and feedback, and subscription status.",
    location: "Region chosen for our database",
  },
  {
    name: "Google / GitHub",
    purpose: "Sign-in, if you choose to continue with that account.",
    location: "USA",
  },
  {
    name: "ElevenLabs",
    purpose: "Turns your spoken answer into text (speech-to-text).",
    location: "USA",
  },
  {
    name: "Anthropic",
    purpose: "Evaluates the transcript of your answer and writes the feedback.",
    location: "USA",
  },
  {
    name: "Stripe",
    purpose: "Payments, subscriptions, invoices and the billing portal.",
    location: "EU and USA",
  },
  {
    name: "Google Ads",
    purpose: "Measures which of our ads lead to Pro subscriptions, only if you accept its cookies.",
    location: "EU and USA",
  },
] as const;
