import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import ExamFormat from "@/components/ExamFormat";
import MockExam from "@/components/MockExam";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { getI18n, type ServerI18n } from "@/i18n/dictionary";
import { auth } from "@/lib/auth";
import { EXAM_TASK_COUNT, examMinutes } from "@/lib/mock-exam";
import { PRO_PRICES, pageMetadata } from "@/lib/site";
import { billingEnabled } from "@/lib/stripe";
import { isPro } from "@/lib/subscription";

// A full mock speaking exam. Pro only: everyone else sees the format and an
// upgrade prompt, which is also what search engines index.

export const metadata: Metadata = pageMetadata({
  title: "YKI Speaking Mock Exam",
  description: `Take a full mock YKI intermediate speaking test: ${EXAM_TASK_COUNT} tasks in the real exam's order (kertominen, keskustelut, tilanteet, puheenvuoro), rated by AI with an overall level from 1 to 6.`,
  path: "/mock-exam",
});

export default async function MockExamPage({ params }: PageProps<"/[lang]/mock-exam">) {
  const { lang } = await params;
  const i18n = getI18n(lang);
  const session = await auth.api.getSession({ headers: await headers() });
  // Without billing configured there's no way to upgrade, so don't gate.
  const pro = !billingEnabled || (session ? await isPro(session.user.id) : false);

  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      {pro ? <MockExam /> : <Locked signedIn={Boolean(session)} i18n={i18n} />}
    </main>
  );
}

function Locked({ signedIn, i18n }: { signedIn: boolean; i18n: ServerI18n }) {
  const { t, fmt, rich } = i18n;
  const m = t.mockExam;
  return (
    <div className="max-w-3xl animate-rise">
      <p className="label">{m.label}</p>
      <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
        {m.locked.title}
      </h1>
      <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
        {fmt(m.locked.lead, { minutes: examMinutes() })}
      </p>

      <h2 className="mt-14 text-xl font-medium tracking-[-0.01em] text-ink-900">
        {m.format.heading}
      </h2>
      <div className="mt-5">
        <ExamFormat />
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link prefetch={false} href="/pricing" className={btnPrimary}>
          {m.locked.getPro}
        </Link>
        <Link href="/speaking" className={btnSecondary}>
          {m.locked.practiseSingle}
        </Link>
        <p className="text-sm text-ink-500 sm:ms-2">
          {fmt(m.locked.priceFrom, { price: PRO_PRICES.monthly })}
          {signedIn ? null : (
            <>
              {" "}
              {rich(m.locked.alreadyPro, {
                link: (chunk) => (
                  <Link
                    prefetch={false}
                    href={`/sign-in?next=${encodeURIComponent("/mock-exam")}`}
                    className="text-ink-900 underline underline-offset-4 hover:text-accent"
                  >
                    {chunk}
                  </Link>
                ),
              })}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
