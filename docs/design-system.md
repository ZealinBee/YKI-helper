# YKI Helper — Design System

> **Product:** A web app that helps learners prepare for the YKI (Yleinen kielitutkinto) exam.
> **Scope:** Visual UI design language — color, type, spacing, the "liquid glass" surface treatment, and the core Practice Test component set.
> **Platform:** Web (Next.js), light-first.
> **Status:** Draft v0.1 — living document.

---

## 1. Design Principles

1. **Calm under pressure.** Exam prep is stressful. Surfaces are soft, warm, and quiet so the *content* is the loudest thing on screen.
2. **Glass, not gloss.** The liquid-glass treatment adds depth and hierarchy — it is never decoration for its own sake. If a panel doesn't need to float, it doesn't get glass.
3. **One thing at a time.** During a test, the UI reduces to the question, the options, and the essentials (timer, progress). Everything else recedes.
4. **Legible before beautiful.** Warm neutrals and generous type sizing keep long reading passages comfortable. Contrast never drops below WCAG AA.
5. **Motion with meaning.** Transitions clarify *where things came from* and *where they went*. Nothing bounces for fun.

---

## 2. Color

Warm-neutral foundation with a single warm accent. The palette is intentionally low-chroma so frosted glass reads clean rather than muddy.

### 2.1 Base neutrals (warm gray / cream)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#F7F4EF` | App background (warm off-white / cream) |
| `--bg-subtle` | `#EFEBE3` | Recessed areas, page gutters |
| `--surface` | `#FDFBF7` | Solid cards where glass isn't used |
| `--ink-900` | `#211F1B` | Primary text (near-black, warm) |
| `--ink-700` | `#4A463F` | Secondary text |
| `--ink-500` | `#7A756B` | Tertiary text, captions |
| `--ink-300` | `#B7B1A6` | Disabled, placeholders |
| `--line` | `#E4DED4` | Hairline borders / dividers |

### 2.2 Accent (warm)

| Token | Hex | Use |
|---|---|---|
| `--accent` | `#E07A4B` | Primary actions, active states (warm coral/amber) |
| `--accent-hover` | `#C9673B` | Hover/pressed |
| `--accent-soft` | `#F6E3D6` | Accent-tinted fills, selected option background |
| `--accent-ink` | `#7A3717` | Text/icon on `--accent-soft` |

### 2.3 Semantic

| Token | Hex | Use |
|---|---|---|
| `--success` | `#4E8D6E` | Correct answer, passing score |
| `--success-soft` | `#DDECE3` | Correct-answer fill |
| `--warning` | `#C99A3B` | Time running low, review flags |
| `--danger` | `#C1553F` | Wrong answer, errors |
| `--danger-soft` | `#F1DAD3` | Wrong-answer fill |

> **Rule:** Correct/incorrect states use fill + icon + text, never color alone (colorblind-safe).

### 2.4 Glass tint

Glass surfaces are a translucent warm white. The tint keeps refraction warm to match the palette.

```css
--glass-fill: rgba(253, 251, 247, 0.55);   /* warm white, ~55% */
--glass-fill-strong: rgba(253, 251, 247, 0.72);
--glass-stroke: rgba(255, 255, 255, 0.60);  /* top highlight edge */
--glass-shadow: rgba(60, 50, 38, 0.12);     /* warm, soft */
```

---

## 3. The Liquid Glass Surface

The signature treatment. A glass surface = **translucent warm fill + backdrop blur + a light-catching top edge + a soft warm shadow.** It floats over content that provides subtle color to refract (a faint warm gradient wash lives on `--bg`).

### 3.1 Elevation tiers

| Tier | Where | Blur | Fill |
|---|---|---|---|
| **Glass 1** | Nav bar, sticky headers, timer chip | `blur(16px)` | `--glass-fill` |
| **Glass 2** | Question card, modals, popovers | `blur(24px)` | `--glass-fill-strong` |
| **Glass 3** | Focused/active overlay (e.g. lightbox, confirm) | `blur(32px)` + scrim | `--glass-fill-strong` |

### 3.2 Reference recipe (CSS)

```css
.glass {
  background: var(--glass-fill);
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid var(--glass-stroke);
  border-radius: var(--radius-lg);
  box-shadow:
    0 1px 0 0 rgba(255,255,255,0.5) inset,   /* top inner highlight */
    0 8px 24px -8px var(--glass-shadow),     /* ambient drop */
    0 2px 6px -2px var(--glass-shadow);
}
```

### 3.3 Rules & fallbacks

- **Contrast guard:** any text on glass sits on a spot with an effective luminance that keeps text ≥ 4.5:1. When glass floats over busy content, add a `--glass-fill-strong` layer.
- **No blur stacking:** never nest two blurred surfaces directly — the second reads as noise. Use a solid `--surface` inner card instead.
- **Fallback:** if `backdrop-filter` is unsupported, degrade to `--surface` at 96% opacity with the same border/shadow. Feature-detect with `@supports`.
- **Performance:** blur is GPU-cheap per surface but expensive in bulk. Cap concurrent glass surfaces at ~3 visible; lists/rows are solid, not glass.
- **Motion sensitivity:** honor `prefers-reduced-motion` and `prefers-reduced-transparency` (drop to solid surfaces).

---

## 4. Typography

Geometric sans throughout — **Geist** (or **Inter** as the drop-in fallback). Clean, neutral, dense-content friendly.

```css
--font-sans: "Geist", "Inter", system-ui, sans-serif;
--font-mono: "Geist Mono", ui-monospace, monospace;  /* timers, scores */
```

### 4.1 Type scale (1.250 major-third, 16px base)

| Token | Size / Line | Weight | Use |
|---|---|---|---|
| `display` | 40 / 44 | 600 | Marketing, empty-state hero |
| `h1` | 32 / 38 | 600 | Page title |
| `h2` | 25 / 32 | 600 | Section heading |
| `h3` | 20 / 28 | 600 | Card title, question number |
| `body-lg` | 18 / 30 | 400 | **Reading passages** (comfortable for long text) |
| `body` | 16 / 26 | 400 | Default UI text, answer options |
| `caption` | 14 / 20 | 500 | Labels, metadata |
| `micro` | 12 / 16 | 500 | Timestamps, hints (use sparingly) |
| `numeric` | mono, tabular | 500 | Timer, score, question X/Y |

- **Tabular figures** (`font-variant-numeric: tabular-nums`) for the timer and any counters so they don't jitter.
- Max reading measure: **66ch** for passages.
- Letter-spacing: `-0.01em` on `h1`/`display`; default elsewhere.

---

## 5. Spacing, Radius, Layout

**8px spatial grid** (with a 4px half-step for tight cases).

```css
--space-1: 4px;  --space-2: 8px;  --space-3: 12px;
--space-4: 16px; --space-5: 24px; --space-6: 32px;
--space-7: 48px; --space-8: 64px;
```

**Radius** — glass wants generous, continuous curves.

```css
--radius-sm: 10px;   /* chips, inputs */
--radius-md: 16px;   /* buttons, option rows */
--radius-lg: 24px;   /* cards, glass panels */
--radius-xl: 32px;   /* modals, hero surfaces */
--radius-full: 999px;
```

**Layout**
- Content column max-width: **720px** for test-taking (single focus).
- App shell: sticky glass top bar (Glass 1), centered content, optional right rail on wide screens (≥1200px) for progress.
- Breakpoints: `sm 640 · md 768 · lg 1024 · xl 1280`.

---

## 6. Core Components — Practice Test / Question UI

This is the heart of the product and the primary spec target.

### 6.1 Anatomy

```
┌─────────────────────────────────────────────┐  ← Glass 1 top bar (sticky)
│  ← Back        Reading · Part 2      ⏱ 14:32 │
├─────────────────────────────────────────────┤
│  ▓▓▓▓▓▓▓░░░░░░░░  Question 7 / 20            │  ← progress
│                                               │
│  ┌───────────────────────────────────────┐  │  ← Glass 2 question card
│  │  (optional reading passage, body-lg)   │  │
│  │                                         │  │
│  │  Q. Mikä on ... ?                       │  │
│  │                                         │  │
│  │  ○  Option A                            │  │  ← option rows
│  │  ○  Option B                            │  │
│  │  ●  Option C            (selected)      │  │
│  │  ○  Option D                            │  │
│  └───────────────────────────────────────┘  │
│                                               │
│  🚩 Flag for review          [  Next  → ]    │  ← Glass 1 action bar (sticky bottom)
└─────────────────────────────────────────────┘
```

### 6.2 Component states

**Top bar (Glass 1, sticky)**
- Left: back/close (icon button). Center: section + part label (`caption`). Right: timer chip.
- **Timer chip:** `numeric` mono, tabular. States: normal (`--ink-700`), low-time (< 2 min → `--warning` text + gentle pulse), critical (< 30 s → `--danger`, no pulse to avoid panic).

**Progress bar**
- Track `--line`, fill `--accent`. Label `caption` on the right. Filled segments = answered; current = accent outline.

**Question card (Glass 2)**
- Padding `--space-6`. Reading passage in `body-lg`, max 66ch, with its own scroll if long (card height capped at viewport minus bars).
- Question stem in `h3` weight over `body`.

**Answer option row** — the most-touched element. Radius `--radius-md`, full-width, min tap height 56px.

| State | Fill | Border | Marker |
|---|---|---|---|
| Default | transparent | `--line` | empty circle |
| Hover | `--bg-subtle` | `--line` | empty circle |
| Selected | `--accent-soft` | `--accent` | filled accent circle |
| Correct (review) | `--success-soft` | `--success` | check icon |
| Incorrect (review) | `--danger-soft` | `--danger` | x icon |
| Disabled | `--surface` | `--line` | dim |

- Multi-select variants use squares (checkboxes) instead of circles.
- Selection transition: 120ms fill + marker morph, `ease-out`.

**Action bar (Glass 1, sticky bottom)**
- Secondary: "Flag for review" (ghost button, `--warning` when active).
- Primary: "Next" / "Submit" (accent filled button). Disabled until an answer exists *only if the section requires it*; otherwise always enabled with a "skipped" note.

### 6.3 Buttons

| Variant | Fill | Text | Use |
|---|---|---|---|
| Primary | `--accent` | white | Next, Submit, Start |
| Secondary | glass (Glass 1) | `--ink-900` | Cancel, Back |
| Ghost | transparent | `--ink-700` | Flag, tertiary |
| Danger | `--danger` | white | End test, Delete |

- Height 48px (md), 40px (sm). Radius `--radius-md`. Focus ring: 2px `--accent` offset 2px.

### 6.4 Accessibility for test-taking

- Full keyboard: `↑/↓` or `1–9` to select options, `→`/`Enter` to advance, `F` to flag.
- Options are a proper `radiogroup`; the question stem is the group label.
- Timer announced politely at milestones (10 min, 5 min, 1 min) via `aria-live="polite"`.
- Never trap focus except in explicit confirm modals.

---

## 7. Motion

```css
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--dur-fast: 120ms;   /* state changes: selection, hover */
--dur-base: 220ms;   /* card/question transitions */
--dur-slow: 320ms;   /* modal / overlay entrances */
```

- **Question advance:** outgoing card fades + slides left 12px; incoming fades + slides in from right 12px (`--dur-base`). Reinforces forward progress.
- **Glass entrance:** scale from 0.98 + fade, blur ramps from 0 to target (feels like glass "forming").
- **Reduced motion:** replace all slides with cross-fades ≤ 100ms.

---

## 8. Iconography & Imagery

- **Icons:** single line-weight set (1.75px stroke), rounded joins to match radii. Suggest **Lucide**. Size 20/24.
- **Illustration:** minimal, warm-neutral line art for empty/result states — no stock photography (keeps focus + performance).
- **Flags/labels:** language content (Finnish) always in `--ink-900`; UI chrome may sit in `--ink-500/700`.

---

## 9. Tokens Summary (for implementation)

All tokens live as CSS custom properties on `:root`, mirrored into a Tailwind/theme config (or the Next.js styling approach in this repo). Dark mode adds a parallel token set later; **light is the source of truth for v0.1.**

```css
:root {
  /* neutrals */
  --bg:#F7F4EF; --bg-subtle:#EFEBE3; --surface:#FDFBF7;
  --ink-900:#211F1B; --ink-700:#4A463F; --ink-500:#7A756B; --ink-300:#B7B1A6;
  --line:#E4DED4;
  /* accent */
  --accent:#E07A4B; --accent-hover:#C9673B; --accent-soft:#F6E3D6; --accent-ink:#7A3717;
  /* semantic */
  --success:#4E8D6E; --success-soft:#DDECE3;
  --warning:#C99A3B; --danger:#C1553F; --danger-soft:#F1DAD3;
  /* glass */
  --glass-fill:rgba(253,251,247,.55); --glass-fill-strong:rgba(253,251,247,.72);
  --glass-stroke:rgba(255,255,255,.60); --glass-shadow:rgba(60,50,38,.12);
  /* radius */
  --radius-sm:10px; --radius-md:16px; --radius-lg:24px; --radius-xl:32px; --radius-full:999px;
  /* motion */
  --ease-out:cubic-bezier(.22,1,.36,1); --dur-fast:120ms; --dur-base:220ms; --dur-slow:320ms;
}
```

---

## 10. Open Questions / Next

- [ ] Extend spec to Dashboard, Lesson/study, and Results screens (deferred this round).
- [ ] Define dark-mode token set.
- [ ] Confirm final typeface license (Geist is OFL/free; Inter is OFL).
- [ ] Decide right-rail progress vs. inline for wide screens.
- [ ] Real content audit: longest YKI reading passage to stress-test the card height cap.
```
