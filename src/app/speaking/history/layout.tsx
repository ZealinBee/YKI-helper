import type { Metadata } from "next";

// Personal, on-device history: useful to the learner, nothing for search.
export const metadata: Metadata = {
  title: "Aiemmat harjoitukset",
  robots: { index: false, follow: true },
};

export default function HistoryLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
