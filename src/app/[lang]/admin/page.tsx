import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { container } from "@/components/ui";
import {
  getDaily,
  getFunnel,
  getOverview,
  getRecentAccounts,
  isAdminEmail,
  type DailyPoint,
  type Funnel,
  type Overview,
  type RecentAccount,
} from "@/lib/admin";
import { auth } from "@/lib/auth";

// Owner-only dashboard: usage and the funnel to Pro. Accounts not listed in
// ADMIN_EMAILS get a 404, so the page doesn't advertise itself.
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const RANGES = [
  { key: "7d", label: "7 days", days: 7 },
  { key: "30d", label: "30 days", days: 30 },
  { key: "90d", label: "90 days", days: 90 },
  { key: "all", label: "All time", days: null },
] as const;
type Range = (typeof RANGES)[number];

function parseRange(value: string | string[] | undefined): Range {
  const v = Array.isArray(value) ? value[0] : value;
  return RANGES.find((r) => r.key === v) ?? RANGES[1];
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/sign-in?next=${encodeURIComponent("/admin")}`);
  if (!isAdminEmail(session.user.email)) notFound();

  const range = parseRange((await searchParams).range);
  const [overview, funnel, daily, accounts] = await Promise.all([
    getOverview(range.days),
    getFunnel(range.days),
    getDaily(Math.min(range.days ?? 90, 90)),
    getRecentAccounts(),
  ]);

  return (
    <main className={`${container} flex-1 pt-16 pb-24 sm:pt-24`}>
      <header className="animate-rise">
        <p className="label">Admin</p>
        <h1 className="mt-4 text-[40px] font-medium leading-[1.05] tracking-[-0.03em] text-ink-900 sm:text-[52px]">
          Usage &amp; funnel
        </h1>
        <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-ink-500">
          Who is practising, and where people drop off on the way to Pro. Times are Helsinki time.
        </p>
      </header>

      <RangeTabs active={range.key} />

      <OverviewGrid o={overview} rangeLabel={range.label} />
      <FunnelSection funnel={funnel} rangeLabel={range.label} />
      <DailySection daily={daily} />
      <AccountsSection accounts={accounts} />
    </main>
  );
}

// ---------------------------------------------------------------------------

function RangeTabs({ active }: { active: Range["key"] }) {
  return (
    <nav aria-label="Time range" className="mt-10 flex gap-6 overflow-x-auto border-b border-line">
      {RANGES.map((r) => {
        const on = r.key === active;
        return (
          <Link
            prefetch={false}
            key={r.key}
            href={r.key === "30d" ? "/admin" : `/admin?range=${r.key}`}
            aria-current={on ? "page" : undefined}
            scroll={false}
            className={`relative -mb-px shrink-0 py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              on
                ? "font-medium text-ink-900 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-ink-900"
                : "text-ink-500 hover:text-ink-900"
            }`}
          >
            {r.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SectionHeading({ title, note }: { title: string; note?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
      <h2 className="text-2xl font-medium tracking-[-0.015em] text-ink-900">{title}</h2>
      {note ? <p className="text-sm text-ink-500">{note}</p> : null}
    </div>
  );
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Helsinki" });
const fmtDay = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// ---------------------------------------------------------------------------

function OverviewGrid({ o, rangeLabel }: { o: Overview; rangeLabel: string }) {
  const tiles: { label: string; value: number | string; sub: string }[] = [
    {
      label: "Active learners",
      value: o.learners,
      sub: `got a rated answer · ${o.learnersToday} today`,
    },
    {
      label: "Rated answers",
      value: o.answers,
      sub: `${o.learners ? (o.answers / o.learners).toFixed(1) : "0"} per learner · ${o.answersToday} today`,
    },
    {
      label: "Returning learners",
      value: o.returning,
      sub: `practised on 2+ days · ${o.learners ? pct(o.returning / o.learners) : "0%"} of active`,
    },
    {
      label: "Signed-in learners",
      value: o.signedInLearners,
      sub: `of ${o.learners} active · rest are anonymous`,
    },
    { label: "New accounts", value: o.newAccounts, sub: `${o.accounts} accounts in total` },
    { label: "Pro now", value: o.pro, sub: "subscription or Prep Pass" },
  ];
  return (
    <section className="mt-12" aria-labelledby="overview-h">
      <h2 id="overview-h" className="sr-only">
        Overview
      </h2>
      <p className="text-sm text-ink-500">{rangeLabel}</p>
      <dl className="mt-4 grid grid-cols-2 border-t border-l border-line lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="border-r border-b border-line bg-surface px-4 py-5 sm:px-6">
            <dt className="label text-ink-500">{t.label}</dt>
            <dd className="mt-3 text-[34px] leading-none font-medium tracking-[-0.02em] text-ink-900 tabular-nums sm:text-[40px]">
              {t.value}
            </dd>
            <dd className="mt-2 text-[13px] leading-snug text-ink-500">{t.sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ---------------------------------------------------------------------------

function FunnelSection({ funnel, rangeLabel }: { funnel: Funnel; rangeLabel: string }) {
  const top = funnel.steps[0]?.people ?? 0;
  const walls = new Map(funnel.limitWalls.map((w) => [w.wall, w]));
  const anon = walls.get("anonymous");
  const account = walls.get("account");

  return (
    <section className="mt-20" aria-labelledby="funnel-h">
      <SectionHeading
        title="Funnel to Pro"
        note={
          funnel.trackingSince
            ? `Tracking since ${fmtDate(funnel.trackingSince)}`
            : "No funnel events recorded yet"
        }
      />
      <h2 id="funnel-h" className="sr-only">
        Funnel to Pro
      </h2>
      <p className="mt-3 max-w-[44rem] text-[15px] leading-relaxed text-ink-500">
        Everyone whose first rated answer was in the last {rangeLabel.toLowerCase()}, and how many of
        them went on to each next step (at any time since). Each row only counts people who also
        reached every row above it.
      </p>

      {funnel.biggestDrop && top > 0 ? (
        <p className="mt-6 border-l-2 border-ink-900 pl-4 text-[17px] text-ink-900">
          Biggest drop: <span className="font-medium">{funnel.biggestDrop.from}</span> →{" "}
          <span className="font-medium">{funnel.biggestDrop.to}</span>, only {pct(funnel.biggestDrop.rate)}{" "}
          continue.
        </p>
      ) : null}

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-line text-ink-500">
              <th scope="col" className="label py-3 pr-4 font-medium">Step</th>
              <th scope="col" className="label w-[40%] py-3 pr-4 font-medium">Cohort</th>
              <th scope="col" className="label py-3 pr-4 text-right font-medium">People</th>
              <th scope="col" className="label py-3 pr-4 text-right font-medium">From previous</th>
              <th scope="col" className="label py-3 text-right font-medium" title="Anyone who reached this step in the range, whatever they did before">
                Any path
              </th>
            </tr>
          </thead>
          <tbody>
            {funnel.steps.map((s, i) => {
              const share = top ? s.people / top : 0;
              const weakest = funnel.biggestDrop?.to === s.label && top > 0;
              return (
                <tr key={s.key} className="border-b border-line">
                  <th scope="row" className="py-4 pr-4 font-medium text-ink-900">
                    <span className="mr-3 font-mono text-sm text-ink-300">{i + 1}</span>
                    {s.label}
                  </th>
                  <td className="py-4 pr-4">
                    <div
                      className="h-2 w-full rounded-[2px] bg-bg-subtle"
                      title={`${s.people} of ${top} (${pct(share)} of the cohort)`}
                    >
                      <div
                        className="h-2 rounded-[2px] bg-accent"
                        style={{ width: `${Math.max(share * 100, s.people ? 1 : 0)}%` }}
                      />
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-right text-ink-900 tabular-nums">{s.people}</td>
                  <td
                    className={`py-4 pr-4 text-right tabular-nums ${weakest ? "font-medium text-danger" : "text-ink-700"}`}
                  >
                    {s.ofPrevious === null ? "—" : pct(s.ofPrevious)}
                    {weakest ? <span className="sr-only"> (biggest drop)</span> : null}
                  </td>
                  <td className="py-4 text-right text-ink-500 tabular-nums">{s.anyPath}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <WallNote
          title="No-account limit"
          hint="Ran out of anonymous answers; the next step is signing in."
          people={anon?.people ?? 0}
          extra={
            anon && anon.people
              ? `${anon.signedInSince} signed in afterwards (${pct(anon.signedInSince / anon.people)})`
              : "Nobody yet"
          }
        />
        <WallNote
          title="Free-account limit"
          hint="Used every free answer on an account; the next step is Pro."
          people={account?.people ?? 0}
          extra={account && account.people ? "See “Opened pricing” above for what happened next" : "Nobody yet"}
        />
      </div>
    </section>
  );
}

function WallNote({ title, hint, people, extra }: { title: string; hint: string; people: number; extra: string }) {
  return (
    <div className="border-t border-line pt-4">
      <p className="text-[17px] font-medium text-ink-900">
        {title} <span className="ml-2 font-normal text-ink-500 tabular-nums">{people} people</span>
      </p>
      <p className="mt-1 text-sm text-ink-500">{hint}</p>
      <p className="mt-2 text-sm text-ink-700">{extra}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------

function DailySection({ daily }: { daily: DailyPoint[] }) {
  const totals = daily.reduce(
    (acc, d) => ({ answers: acc.answers + d.answers, signups: acc.signups + d.signups }),
    { answers: 0, signups: 0 },
  );
  return (
    <section className="mt-20" aria-labelledby="daily-h">
      <SectionHeading
        title="Daily active learners"
        note={`Last ${daily.length} days · ${totals.answers} rated answers · ${totals.signups} new accounts`}
      />
      <h2 id="daily-h" className="sr-only">
        Daily active learners
      </h2>
      <BarChart data={daily} />
      <details className="mt-6 text-sm text-ink-700">
        <summary className="cursor-pointer text-ink-500 hover:text-ink-900">Show as table</summary>
        <div className="mt-3 max-h-80 overflow-y-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-ink-500">
                <th scope="col" className="py-2 pr-4 font-medium">Day</th>
                <th scope="col" className="py-2 pr-4 text-right font-medium">Learners</th>
                <th scope="col" className="py-2 pr-4 text-right font-medium">Answers</th>
                <th scope="col" className="py-2 text-right font-medium">New accounts</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.day} className="border-b border-line">
                  <td className="py-2 pr-4">{fmtDay(d.day)}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{d.learners}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{d.answers}</td>
                  <td className="py-2 text-right tabular-nums">{d.signups}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

/** One accent bar per day; hover shows the day's numbers. */
function BarChart({ data }: { data: DailyPoint[] }) {
  const max = Math.max(1, ...data.map((d) => d.learners));
  const H = 160;
  const gap = 2;
  const W = data.length * 12;
  const barW = W / data.length - gap;
  return (
    <figure className="mt-8">
      <div className="relative">
        <span className="absolute -top-5 left-0 text-xs text-ink-500 tabular-nums">{max}</span>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="block h-40 w-full"
          role="img"
          aria-label={`Daily active learners, peak ${max}`}
        >
          <line x1="0" x2={W} y1="0.5" y2="0.5" stroke="var(--color-line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {data.map((d, i) => {
            const h = d.learners ? Math.max(2, (d.learners / max) * (H - 4)) : 0;
            const x = i * (barW + gap) + gap / 2;
            return (
              <g key={d.day}>
                {/* Full-height hit target so hovering a short or empty day still works. */}
                <rect x={x - gap / 2} y={0} width={barW + gap} height={H} fill="transparent">
                  <title>{`${fmtDay(d.day)}: ${d.learners} learners, ${d.answers} answers, ${d.signups} new accounts`}</title>
                </rect>
                {h ? (
                  <rect x={x} y={H - h} width={barW} height={h} rx={1.5} fill="var(--color-accent)" pointerEvents="none" />
                ) : null}
              </g>
            );
          })}
          <line x1="0" x2={W} y1={H - 0.5} y2={H - 0.5} stroke="var(--color-ink-300)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <figcaption className="mt-2 flex justify-between text-xs text-ink-500">
        <span>{data[0] ? fmtDay(data[0].day) : ""}</span>
        <span>{data.at(-1) ? fmtDay(data.at(-1)!.day) : ""}</span>
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------

function AccountsSection({ accounts }: { accounts: RecentAccount[] }) {
  return (
    <section className="mt-20" aria-labelledby="accounts-h">
      <SectionHeading title="Newest accounts" note={`Latest ${accounts.length}`} />
      <h2 id="accounts-h" className="sr-only">
        Newest accounts
      </h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b border-line text-ink-500">
              <th scope="col" className="label py-3 pr-4 font-medium">Account</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Joined</th>
              <th scope="col" className="label py-3 pr-4 text-right font-medium">Rated answers</th>
              <th scope="col" className="label py-3 pr-4 font-medium">Last answer</th>
              <th scope="col" className="label py-3 font-medium">Plan</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} className="border-b border-line">
                <td className="py-3 pr-4">
                  <span className="block text-ink-900">{a.name || "—"}</span>
                  <span className="block text-sm text-ink-500">{a.email}</span>
                </td>
                <td className="py-3 pr-4 text-ink-700">{fmtDate(a.createdAt)}</td>
                <td className="py-3 pr-4 text-right text-ink-900 tabular-nums">{a.answers}</td>
                <td className="py-3 pr-4 text-ink-700">{a.lastAnswer ? fmtDate(a.lastAnswer) : "Never"}</td>
                <td className="py-3">
                  {a.pro ? <span className="font-medium text-accent">Pro</span> : <span className="text-ink-500">Free</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
