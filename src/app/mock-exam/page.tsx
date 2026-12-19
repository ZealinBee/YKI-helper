import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import ExamFormat from "@/components/ExamFormat";
import MockExam from "@/components/MockExam";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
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

export default async function MockExamPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  // Without billing configured there's no way to upgrade, so don't gate.
  const pro = !billingEnabled || (session ? await isPro(session.user.id) : false);

  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      {pro ? <MockExam /> : <Locked signedIn={Boolean(session)} />}
    </main>
  );
}

function Locked({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="max-w-3xl animate-rise">
      <p className="label">Mock exam · Pro</p>
      <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
        Rehearse the whole speaking test
      </h1>
      <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
        The mock exam runs all four parts of the intermediate speaking test back to back, timed
        like the real thing, and ends with an overall level from 1 to 6 and full feedback on every
        answer. It takes about {examMinutes()} minutes and is part of Pro.
      </p>

      <h2 className="mt-14 text-xl font-medium tracking-[-0.01em] text-ink-900">The format</h2>
      <div className="mt-5">
        <ExamFormat />
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
        {signedIn ? (
          <Link href="/pricing" className={btnPrimary}>
            Get Pro
          </Link>
        ) : (
          <Link href={`/sign-in?next=${encodeURIComponent("/mock-exam")}`} className={btnPrimary}>
            Sign in to start
          </Link>
        )}
        <Link href="/speaking" className={btnSecondary}>
          Practise single tasks
        </Link>
        <p className="text-sm text-ink-500 sm:ml-2">Pro from €{PRO_PRICES.monthly}/month.</p>
      </div>
    </div>
  );
}
