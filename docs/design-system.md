# YKI Speaking Practice — Design System

> **Product:** A web app for practicing the speaking section of the YKI (Yleinen kielitutkinto) test. AI rates each spoken answer on the 1–6 scale and explains what to improve.
> **Direction:** Nordic, editorial, premium but plain. Calm paper, ink typography, hairline structure, one deep-blue accent.
> **Platform:** Web (Next.js + Tailwind v4), light only, LTR and RTL.
> **Status:** v1.0. Replaces the earlier warm "liquid glass" draft.

---

## 1. Principles

1. **Typography does the work.** Hierarchy comes from size, weight and space, not from boxes, colour or shadows.
2. **Hairlines, not cards.** Structure is drawn with 1px `line` rules. A bordered white surface is used only for a few focal objects (the recorder, the score, the example result).
3. **One accent, used sparingly.** Deep Finnish blue marks progress and the "improved" side of things. Primary buttons are ink, not blue.
4. **Flat and quiet.** No glass, blur effects, gradients, glows, coloured shadows, pill badges or bouncy hover lifts.
5. **Exam content is Finnish, chrome is in the learner's language.** The chrome comes in 10 languages (see `docs/i18n.md`); everything the learner practices with (tasks, hints, AI feedback, transcripts) stays Finnish and is marked `lang="fi"`. Use logical (start/end) spacing so Arabic and Persian mirror correctly.

---

## 2. Colour

Tokens live in `src/app/globals.css` under `@theme`, so Tailwind generates `bg-bg`, `text-ink-900`, `border-line` and so on.

| Token | Hex | Use |
|---|---|---|
| `bg` | `#F7F6F2` | Page background (warm paper) |
| `bg-subtle` | `#EFEEE8` | Skeletons, rare recessed areas |
| `surface` | `#FFFFFF` | Focal panels, the task list band |
| `ink-900` | `#17191C` | Primary text, primary buttons, active states |
| `ink-700` | `#41454B` | Body copy |
| `ink-500` | `#6B6F76` | Secondary text, labels |
| `ink-300` | `#B4B6BA` | Numbers in lists, placeholders, inactive |
| `line` | `#E4E2DC` | All rules and borders |
| `accent` | `#1C3D6B` | Level bars, polished text, links on hover |
| `accent-soft` | `#E8EDF4` | Tint behind the polished answer |
| `success` / `success-soft` | `#2E6A4E` / `#E4EFE8` | "Meets the intermediate level", completed |
| `warning` / `warning-soft` | `#94600F` / `#F5ECDC` | Below intermediate, over time |
| `danger` / `danger-soft` | `#A8392C` / `#F6E4E0` | Recording, errors, removed words |

State is never colour alone: always pair it with text or an icon.

---

## 3. Typography

Geist (sans) throughout; Geist Mono only for small list numerals (`01`, `1`).

| Role | Size / leading | Weight | Tracking |
|---|---|---|---|
| Display (hero, page titles) | 40–60px / 1.05 | 500 | −0.03em |
| Task title | 40–48px / 1.1 | 500 | −0.025em |
| Section heading | 20–32px | 500 | −0.01 to −0.02em |
| Lead | 18–20px / 1.6 | 400 | — |
| Body / list item | 17px / 1.7 | 400 | — |
| Secondary | 15px | 400 | — |
| `.label` | 12px / 16px, uppercase | 500 | +0.08em |

- Big numbers (timer, level) are sans, 500, tight tracking, `tabular-nums`.
- Reading measure: max 60–68ch.

---

## 4. Space, radius, layout

- Container: `max-w-6xl`, gutters 20px (mobile) and 32px (≥sm). Use `container` from `src/components/ui.ts`.
- Generous vertical rhythm: sections 64–112px apart; list rows 16–24px padding.
- Radius: `sm 4` (checkboxes), `md 8` (buttons, inputs), `lg 12` (panels). Nothing rounder except circles.
- Shadows: none.

---

## 5. Components

Shared class strings live in `src/components/ui.ts`.

- **Buttons:** `btnPrimary` (ink fill, white text, 44px), `btnSecondary` (white, hairline), `btnDanger` (stop recording), `btnText` (text + arrow), `btnSmall` (toolbars), `linkQuiet` (back links).
- **Header:** paper background, hairline bottom, wordmark left, text nav right; active link has a 1px ink underline.
- **Tabs:** text tabs on a hairline; the active tab gets a 2px ink underline drawn inside the tab.
- **Lists:** rows separated by hairlines, title 17px/500, one muted line under it, controls on the right.
- **Checkbox (completed):** 18px square, `ink-300` border; filled `success` with a white check when done.
- **Recorder panel:** white, hairline, 12px radius; 3-step stepper (2px bars), thin 3px timer ring, full-width buttons. On phones the primary action and live timer are mirrored in a fixed bottom bar.
- **Score:** large level numeral with `/ 6`, a six-segment 4px bar in `accent`, band labels (Basic / Intermediate / Advanced) underneath.
- **Corrections:** table-like rows: number, struck-through original over the corrected form, explanation in a third column on wide screens.

---

## 6. Motion

- `animate-rise`: 400ms fade + 6px rise for page-level entrances only.
- State changes: colour transitions at 150ms `ease-out`. No scale or lift effects.
- `prefers-reduced-motion` disables animation.

---

## 7. Brand

- Mark: white speech bubble with a four-bar sound wave on a deep-blue (`#1C3D6B`) rounded tile. Source: `src/app/icon.svg` and `src/components/Logo.tsx` (keep in sync).
- Favicon set: `src/app/icon.svg`, `src/app/favicon.ico` (16/32/48), `src/app/apple-icon.png` (180, full-bleed).
- Share image: `src/app/opengraph-image.tsx`, same palette and type.
