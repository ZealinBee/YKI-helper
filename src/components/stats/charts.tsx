"use client";

// Small, dependency-free charts for the statistics page. Flat and quiet per the
// design system: hairline grid, ink-300 raw marks, one accent for the series
// that matters, values in text tokens. Every chart has a hover/focus readout.
// The plotting areas are always dir="ltr" (time runs left to right, the axes
// don't mirror); legends and readouts around them follow the page direction.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/i18n/client";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export interface SeriesPoint {
  createdAt: number;
  value: number;
  rolling: number;
  title: string;
  detail?: string;
}

/**
 * One dot per session (equal spacing, oldest left) with a rolling-average line
 * in the accent. Optional dashed reference line, e.g. the intermediate level.
 */
export function SeriesChart({
  points,
  min,
  max,
  ticks,
  reference,
  valueLabel,
  rollingLabel,
  height = 240,
  ariaLabel,
}: {
  points: SeriesPoint[];
  min: number;
  max: number;
  ticks: number[];
  reference?: { value: number; label: string };
  valueLabel: (v: number) => string;
  rollingLabel: string;
  height?: number;
  ariaLabel: string;
}) {
  const { t, intl } = useI18n();
  const shortDate = useMemo(
    () => new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", timeZone: "Europe/Helsinki" }),
    [intl],
  );
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const pad = { top: 12, right: 12, bottom: 28, left: 28 };
  const w = Math.max(0, width - pad.left - pad.right);
  const h = height - pad.top - pad.bottom;
  const n = points.length;
  const x = (i: number) => pad.left + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => pad.top + h - ((v - min) / (max - min || 1)) * h;
  const rollingPath = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.rolling)}`).join("");
  const dotR = n > 80 ? 2.5 : 4;

  function onMove(clientX: number, rect: DOMRect) {
    if (n === 0 || w <= 0) return;
    const rel = clientX - rect.left - pad.left;
    setHover(Math.min(n - 1, Math.max(0, Math.round(n <= 1 ? 0 : (rel / w) * (n - 1)))));
  }

  const active = hover !== null ? points[hover] : null;

  return (
    <div>
      <div ref={ref} dir="ltr" className="relative" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={ariaLabel}
            className="block touch-none select-none"
            onPointerMove={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerDown={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerLeave={() => setHover(null)}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
                <text x={pad.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-ink-300 text-[11px] tabular-nums">
                  {t}
                </text>
              </g>
            ))}
            {reference && (
              <g>
                <line
                  x1={pad.left}
                  x2={pad.left + w}
                  y1={y(reference.value)}
                  y2={y(reference.value)}
                  stroke="var(--color-success)"
                  strokeDasharray="4 4"
                />
                <text x={pad.left + w} y={y(reference.value) - 6} textAnchor="end" className="fill-success text-[11px]">
                  {reference.label}
                </text>
              </g>
            )}
            {points.map((p, i) => (
              <circle
                key={i}
                cx={x(i)}
                cy={y(p.value)}
                r={hover === i ? dotR + 1.5 : dotR}
                fill={hover === i ? "var(--color-ink-900)" : "var(--color-ink-300)"}
                stroke="var(--color-surface)"
                strokeWidth={2}
              />
            ))}
            {n > 1 && (
              <path d={rollingPath} fill="none" stroke="var(--color-accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            )}
            {active && hover !== null && (
              <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + h} stroke="var(--color-ink-300)" strokeWidth={1} />
            )}
            {n > 0 && (
              <>
                <text x={pad.left} y={height - 8} className="fill-ink-500 text-[11px]">
                  {shortDate.format(points[0].createdAt)}
                </text>
                {n > 1 && (
                  <text x={pad.left + w} y={height - 8} textAnchor="end" className="fill-ink-500 text-[11px]">
                    {shortDate.format(points[n - 1].createdAt)}
                  </text>
                )}
              </>
            )}
          </svg>
        )}
      </div>
      <div className="mt-3 flex min-h-11 flex-wrap items-start justify-between gap-x-6 gap-y-2 text-sm">
        <div className="flex items-center gap-5 text-ink-500">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-ink-300" aria-hidden="true" />
            {t.stats.charts.eachSession}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded-full bg-accent" aria-hidden="true" />
            {rollingLabel}
          </span>
        </div>
        <p className="text-end text-ink-500" aria-live="polite">
          {active ? (
            <>
              <span className="text-ink-900">{shortDate.format(active.createdAt)}</span>
              <span className="mx-1.5 text-ink-300">·</span>
              <span lang="fi">{active.title}</span>
              <span className="mx-1.5 text-ink-300">·</span>
              <span className="font-medium tabular-nums text-ink-900">{valueLabel(active.value)}</span>
              {active.detail ? <span className="text-ink-500"> ({active.detail})</span> : null}
            </>
          ) : (
            <span className="text-ink-300">{t.stats.charts.hoverChart}</span>
          )}
        </p>
      </div>
    </div>
  );
}

/** Vertical columns with a hover/focus readout line underneath. */
export function ColumnChart({
  data,
  height = 160,
  emptyHint,
  ariaLabel,
  highlight,
}: {
  data: { key: string; label: string; value: number; readout: ReactNode }[];
  height?: number;
  emptyHint?: string;
  ariaLabel: string;
  /** Keys drawn in the accent; the rest are ink-300. Defaults to all accent. */
  highlight?: (key: string) => boolean;
}) {
  const { t } = useI18n();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const active = hover !== null ? data[hover] : null;
  const dense = data.length > 12;

  return (
    <div>
      <div dir="ltr">
        <div role="img" aria-label={ariaLabel} className="flex items-end gap-[2px] border-b border-line" style={{ height }} onPointerLeave={() => setHover(null)}>
          {data.map((d, i) => {
            const pct = (d.value / max) * 100;
            const lit = highlight ? highlight(d.key) : true;
            return (
              <button
                key={d.key}
                type="button"
                aria-label={`${d.label}: ${d.value}`}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="group relative flex h-full flex-1 items-end justify-center focus-visible:outline-none"
              >
                <span
                  className={`block w-full max-w-10 rounded-t-[4px] transition-colors duration-150 ${
                    hover === i ? "bg-ink-900" : lit ? "bg-accent" : "bg-ink-300"
                  } group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2`}
                  style={{ height: d.value > 0 ? `max(${pct}%, 3px)` : 0 }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-[2px]">
          {data.map((d, i) => (
            <span key={d.key} className="flex-1 text-center text-[11px] tabular-nums text-ink-500">
              {!dense || i % 3 === 0 ? d.label : ""}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 min-h-5 text-sm text-ink-500" aria-live="polite">
        {active ? active.readout : <span className="text-ink-300">{emptyHint ?? t.stats.charts.hoverColumn}</span>}
      </p>
    </div>
  );
}

/** Monday 1 January 2024, so day i of a week is MONDAY + i days. */
const MONDAY = Date.UTC(2024, 0, 1);
/** Rows of the calendar that get a weekday label (Mon, Wed, Fri, Sun). */
const LABELLED_WEEKDAYS = new Set([0, 2, 4, 6]);

function heatClass(count: number): string {
  if (count === 0) return "bg-bg-subtle";
  if (count === 1) return "bg-[color-mix(in_srgb,var(--color-accent)_35%,white)]";
  if (count === 2) return "bg-[color-mix(in_srgb,var(--color-accent)_65%,white)]";
  return "bg-accent";
}

/** Calendar of practice days: columns are weeks (Mon–Sun), oldest left. */
export function Heatmap({ weeks }: { weeks: ({ day: number; count: number } | null)[][] }) {
  const { t, plural, intl } = useI18n();
  const { dayLong, monthShort, weekdays } = useMemo(() => {
    const weekday = new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" });
    return {
      dayLong: new Intl.DateTimeFormat(intl, { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
      monthShort: new Intl.DateTimeFormat(intl, { month: "short", timeZone: "UTC" }),
      weekdays: Array.from({ length: 7 }, (_, i) =>
        LABELLED_WEEKDAYS.has(i) ? weekday.format(MONDAY + i * 86_400_000) : "",
      ),
    };
  }, [intl]);
  const [hover, setHover] = useState<{ day: number; count: number } | null>(null);

  return (
    <div>
      <div dir="ltr" className="flex gap-2 overflow-x-auto no-scrollbar">
        <div className="grid shrink-0 grid-rows-[16px_repeat(7,13px)] gap-[3px] pe-1 text-[10px] text-ink-300">
          <span />
          {weekdays.map((d, i) => (
            <span key={i} className="flex items-center leading-none">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-flow-col gap-[3px]" onPointerLeave={() => setHover(null)}>
          {weeks.map((week, wi) => {
            const first = week[0];
            const prev = weeks[wi - 1]?.[0];
            const newMonth =
              first && (!prev || new Date(first.day * 86_400_000).getUTCMonth() !== new Date(prev.day * 86_400_000).getUTCMonth());
            return (
              <div key={wi} className="grid w-[13px] grid-rows-[16px_repeat(7,13px)] gap-[3px]">
                <span className="overflow-visible whitespace-nowrap text-[10px] leading-4 text-ink-500">
                  {newMonth && first ? monthShort.format(first.day * 86_400_000) : ""}
                </span>
                {week.map((cell, di) =>
                  cell ? (
                    <button
                      key={di}
                      type="button"
                      aria-label={`${dayLong.format(cell.day * 86_400_000)}: ${plural(t.stats.common.sessions, cell.count)}`}
                      onPointerEnter={() => setHover(cell)}
                      onFocus={() => setHover(cell)}
                      onBlur={() => setHover(null)}
                      className={`h-[13px] w-[13px] rounded-[3px] ${heatClass(cell.count)} ${
                        hover?.day === cell.day ? "ring-2 ring-ink-900 ring-offset-1" : ""
                      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
                    />
                  ) : (
                    <span key={di} className="h-[13px] w-[13px]" />
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="min-h-5 text-ink-500" aria-live="polite">
          {hover ? (
            <>
              <span className="text-ink-900">{dayLong.format(hover.day * 86_400_000)}</span>
              <span className="mx-1.5 text-ink-300">·</span>
              <span className="tabular-nums">{plural(t.stats.common.sessions, hover.count)}</span>
            </>
          ) : (
            <span className="text-ink-300">{t.stats.charts.hoverDay}</span>
          )}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-ink-500">
          {t.stats.charts.less}
          {[0, 1, 2, 3].map((c) => (
            <span key={c} className={`h-3 w-3 rounded-[3px] ${heatClass(c)}`} aria-hidden="true" />
          ))}
          {t.stats.charts.more}
        </div>
      </div>
    </div>
  );
}
