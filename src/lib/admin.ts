// Data for the /admin dashboard: who is actually using the app, and where the
// funnel to Pro loses people. Read-only SQL over practice_usage (every rated
// answer, all history), funnel_event (the four funnel steps, see funnel.ts),
// user, subscription and prep_pass. "Paid" means a Pro subscription or a
// one-off Prep Pass.
//
// Admins are listed by email in ADMIN_EMAILS (comma-separated). Without it
// nobody can open the dashboard.

import { sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { FUNNEL_STEPS, type FunnelEventName } from "@/lib/funnel";

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase());
}

const TZ = "Europe/Helsinki";
const ACCESS_STATUSES = sql`('active', 'trialing', 'past_due')`;
/** Statuses meaning the person did subscribe at some point (incl. since cancelled). */
const EVER_SUBSCRIBED = sql`('active', 'trialing', 'past_due', 'canceled', 'unpaid', 'paused')`;
const PERSON = sql.raw("coalesce(user_id, visitor_id)");

function since(days: number | null): SQL {
  return days === null ? sql`'-infinity'::timestamptz` : sql`now() - make_interval(days => ${days})`;
}
const startOfToday = sql.raw(`(date_trunc('day', now() at time zone '${TZ}') at time zone '${TZ}')`);

async function rows<T>(query: SQL): Promise<T[]> {
  const res = await db.execute(query);
  return res.rows as T[];
}

const n = (v: unknown) => Number(v ?? 0);

/** A timestamptz as epoch milliseconds (drivers differ in how they return dates). */
const epochMs = (expr: SQL) => sql`(extract(epoch from ${expr}) * 1000)::float8`;

// ---------------------------------------------------------------------------

export type Overview = {
  learners: number;
  learnersToday: number;
  answers: number;
  answersToday: number;
  /** Learners with rated answers on 2+ different days in the range. */
  returning: number;
  /** Learners in the range who were signed in for at least one answer. */
  signedInLearners: number;
  accounts: number;
  newAccounts: number;
  pro: number;
};

export async function getOverview(days: number | null): Promise<Overview> {
  const from = since(days);
  const [usage] = await rows<Record<string, unknown>>(sql`
    select
      count(distinct ${PERSON}) filter (where created_at >= ${from}) as learners,
      count(distinct ${PERSON}) filter (where created_at >= ${startOfToday}) as learners_today,
      count(*) filter (where created_at >= ${from}) as answers,
      count(*) filter (where created_at >= ${startOfToday}) as answers_today,
      count(distinct user_id) filter (where created_at >= ${from}) as signed_in_learners
    from practice_usage
    where kind = 'evaluate'
  `);
  const [returning] = await rows<{ n: unknown }>(sql`
    select count(*) as n from (
      select ${PERSON}
      from practice_usage
      where kind = 'evaluate' and created_at >= ${from}
      group by 1
      having count(distinct date_trunc('day', created_at at time zone ${TZ})) >= 2
    ) t
  `);
  const [accounts] = await rows<Record<string, unknown>>(sql`
    select count(*) as total, count(*) filter (where created_at >= ${from}) as new
    from "user"
  `);
  const [pro] = await rows<{ n: unknown }>(sql`
    select count(*) as n from (
      select reference_id from subscription where plan = 'pro' and status in ${ACCESS_STATUSES}
      union
      select user_id from prep_pass where now() between starts_at and ends_at
    ) t
  `);
  return {
    learners: n(usage?.learners),
    learnersToday: n(usage?.learners_today),
    answers: n(usage?.answers),
    answersToday: n(usage?.answers_today),
    returning: n(returning?.n),
    signedInLearners: n(usage?.signed_in_learners),
    accounts: n(accounts?.total),
    newAccounts: n(accounts?.new),
    pro: n(pro?.n),
  };
}

// ---------------------------------------------------------------------------

export type DailyPoint = { day: string; learners: number; answers: number; signups: number };

/** One point per Helsinki day for the last `days` days, oldest first. */
export async function getDaily(days: number): Promise<DailyPoint[]> {
  const from = since(days);
  const usage = await rows<{ day: string; learners: unknown; answers: unknown }>(sql`
    select to_char(created_at at time zone ${TZ}, 'YYYY-MM-DD') as day,
           count(distinct ${PERSON}) as learners,
           count(*) as answers
    from practice_usage
    where kind = 'evaluate' and created_at >= ${from}
    group by 1
  `);
  const signups = await rows<{ day: string; n: unknown }>(sql`
    select to_char(created_at at time zone 'UTC' at time zone ${TZ}, 'YYYY-MM-DD') as day, count(*) as n
    from "user"
    where created_at >= ${from}
    group by 1
  `);
  const byDay = new Map<string, DailyPoint>();
  // Walk calendar days in Helsinki, so empty days show as zero.
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  for (let i = days - 1; i >= 0; i--) {
    const day = fmt.format(new Date(Date.now() - i * 86_400_000));
    byDay.set(day, { day, learners: 0, answers: 0, signups: 0 });
  }
  for (const r of usage) {
    const p = byDay.get(r.day);
    if (p) Object.assign(p, { learners: n(r.learners), answers: n(r.answers) });
  }
  for (const r of signups) {
    const p = byDay.get(r.day);
    if (p) p.signups = n(r.n);
  }
  return [...byDay.values()];
}

// ---------------------------------------------------------------------------

export type FunnelStep = {
  key: FunnelEventName | "paid";
  label: string;
  /** Cohort members who reached this step and every step before it. */
  people: number;
  /** Share of the previous step (null for the first). */
  ofPrevious: number | null;
  /** Anyone who reached this step in the range, whatever path they took. */
  anyPath: number;
};

export type Funnel = {
  steps: FunnelStep[];
  /** Step whose conversion from the previous one is lowest. */
  biggestDrop: { from: string; to: string; rate: number } | null;
  limitWalls: { wall: string; people: number; signedInSince: number }[];
  /** When tracking started (first recorded event), or null if none yet. */
  trackingSince: Date | null;
};

/**
 * The cohort is everyone whose first rated answer falls in the range; later
 * steps count whenever they happened. A person reaches step N only if they
 * also reached every earlier step, so each row is a strict subset of the last.
 */
export async function getFunnel(days: number | null): Promise<Funnel> {
  const from = since(days);
  const perPerson = await rows<{ person: string; name: FunnelEventName; first_at: unknown; in_range: boolean }>(sql`
    select ${PERSON} as person, name, ${epochMs(sql`min(created_at)`)} as first_at, bool_or(created_at >= ${from}) as in_range
    from funnel_event
    group by 1, 2
  `);
  const subscribed = new Set(
    (
      await rows<{ id: string }>(sql`
        select reference_id as id from subscription
        where plan = 'pro' and status in ${EVER_SUBSCRIBED}
        union
        select user_id from prep_pass
      `)
    ).map((r) => r.id),
  );
  const [started] = await rows<{ at: unknown }>(sql`select ${epochMs(sql`min(created_at)`)} as at from funnel_event`);

  const reached = new Map<string, Set<string>>();
  const anyPath = new Map<string, number>();
  const cohort = new Set<string>();
  const sinceMs = days === null ? -Infinity : Date.now() - days * 86_400_000;
  for (const r of perPerson) {
    if (!reached.has(r.person)) reached.set(r.person, new Set());
    reached.get(r.person)!.add(r.name);
    if (r.in_range) anyPath.set(r.name, (anyPath.get(r.name) ?? 0) + 1);
    if (r.name === "first_rated_answer" && n(r.first_at) >= sinceMs) cohort.add(r.person);
  }

  const chain: { key: FunnelStep["key"]; label: string; has: (person: string) => boolean }[] = [
    ...FUNNEL_STEPS.map((s) => ({
      key: s.name,
      label: s.label,
      has: (p: string) => reached.get(p)?.has(s.name) ?? false,
    })),
    { key: "paid" as const, label: "Paid (subscription or pass)", has: (p: string) => subscribed.has(p) },
  ];

  let remaining = [...cohort];
  const steps: FunnelStep[] = chain.map((step, i) => {
    const before = remaining.length;
    remaining = remaining.filter(step.has);
    return {
      key: step.key,
      label: step.label,
      people: remaining.length,
      ofPrevious: i === 0 ? null : before ? remaining.length / before : 0,
      anyPath:
        step.key === "paid"
          ? [...subscribed].filter((id) => reached.has(id)).length
          : (anyPath.get(step.key) ?? 0),
    };
  });

  let biggestDrop: Funnel["biggestDrop"] = null;
  for (let i = 1; i < steps.length; i++) {
    const rate = steps[i].ofPrevious;
    if (rate === null || steps[i - 1].people === 0) continue;
    if (!biggestDrop || rate < biggestDrop.rate) {
      biggestDrop = { from: steps[i - 1].label, to: steps[i].label, rate };
    }
  }

  const limitWalls = (
    await rows<{ wall: string; people: unknown; signed_in: unknown }>(sql`
      select coalesce(props->>'wall', 'unknown') as wall,
             count(distinct ${PERSON}) as people,
             count(distinct user_id) as signed_in
      from funnel_event
      where name = 'limit_hit' and created_at >= ${from}
      group by 1
      order by 1
    `)
  ).map((r) => ({ wall: r.wall, people: n(r.people), signedInSince: n(r.signed_in) }));

  return { steps, biggestDrop, limitWalls, trackingSince: started?.at ? new Date(n(started.at)) : null };
}

// ---------------------------------------------------------------------------

export type RecentAccount = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  answers: number;
  lastAnswer: Date | null;
  pro: boolean;
};

export async function getRecentAccounts(limit = 30): Promise<RecentAccount[]> {
  const list = await rows<Record<string, unknown>>(sql`
    select u.id, u.name, u.email,
           -- "user".created_at is a timestamp without time zone, written in UTC.
           ${epochMs(sql`u.created_at at time zone 'UTC'`)} as created_at,
           count(pu.id) as answers,
           ${epochMs(sql`max(pu.created_at)`)} as last_answer,
           (exists (
             select 1 from subscription s
             where s.reference_id = u.id and s.plan = 'pro' and s.status in ${ACCESS_STATUSES}
           ) or exists (
             select 1 from prep_pass p where p.user_id = u.id and now() between p.starts_at and p.ends_at
           )) as pro
    from "user" u
    left join practice_usage pu on pu.user_id = u.id and pu.kind = 'evaluate'
    group by u.id
    order by u.created_at desc
    limit ${limit}
  `);
  return list.map((r) => ({
    id: String(r.id),
    name: String(r.name ?? ""),
    email: String(r.email ?? ""),
    createdAt: new Date(n(r.created_at)),
    answers: n(r.answers),
    lastAnswer: r.last_answer === null ? null : new Date(n(r.last_answer)),
    pro: Boolean(r.pro),
  }));
}
