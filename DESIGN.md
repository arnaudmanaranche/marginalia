---
name: "Marginalia studio"
description: "A flat, dense, high-contrast reading desk for machine-written code reviews, with the live surfaces of a developer tool for the jobs the factory runs."
colors:
  canvas-dark: "oklch(14.1% 0.005 285.823)"
  surface-dark: "oklch(21% 0.006 285.885)"
  line-dark: "oklch(27.4% 0.006 286.033)"
  text-dark: "oklch(96.7% 0.001 286.375)"
  text-muted-dark: "oklch(70.5% 0.015 286.067)"
  canvas-light: "oklch(98.5% 0)"
  surface-light: "#ffffff"
  line-light: "oklch(92% 0.004 286.32)"
  text-light: "oklch(21% 0.006 285.885)"
  text-muted-light: "oklch(44.2% 0.017 285.786)"
  text-subtle: "oklch(55.2% 0.016 285.938)"
  signal-blue: "oklch(62.3% 0.214 259.815)"
  signal-blue-action: "oklch(54.6% 0.245 262.881)"
  changes-red-light: "oklch(57.7% 0.245 27.325)"
  changes-red-dark: "oklch(70.4% 0.191 22.216)"
  approved-green-light: "oklch(59.6% 0.145 163.225)"
  approved-green-dark: "oklch(76.5% 0.177 163.223)"
  important-amber-light: "oklch(55.5% 0.163 48.998)"
  important-amber-dark: "oklch(87.9% 0.169 91.605)"
  semantic-violet-light: "oklch(49.1% 0.27 292.581)"
  semantic-violet-dark: "oklch(81.1% 0.111 293.571)"
  state-ok-light: "oklch(59.6% 0.145 163.225)"
  state-ok-dark: "oklch(76.5% 0.177 163.223)"
  state-run-light: "oklch(54.6% 0.245 262.881)"
  state-run-dark: "oklch(70.7% 0.165 254.624)"
  state-warn-light: "oklch(66.6% 0.179 58.318)"
  state-warn-dark: "oklch(82.8% 0.189 84.429)"
  state-fail-light: "oklch(57.7% 0.245 27.325)"
  state-fail-dark: "oklch(70.4% 0.191 22.216)"
  state-idle-light: "oklch(70.5% 0.015 286.067)"
  state-idle-dark: "oklch(44.2% 0.017 285.786)"
typography:
  display:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: "1.2"
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: "1.3"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: "1.4"
  body:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.43"
  label:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1.33"
  prose:
    fontFamily: "ui-sans-serif, -apple-system, 'Inter', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.75"
  micro:
    fontFamily: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: "1rem"
  code:
    fontFamily: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, monospace"
    fontSize: "0.85em"
    fontWeight: 400
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "16px"
  stat-tile:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  button-primary:
    backgroundColor: "{colors.signal-blue-action}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "6px 12px"
    typography: "{typography.body}"
  button-secondary:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.lg}"
    padding: "6px 12px"
    typography: "{typography.body}"
  badge:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-muted-dark}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    typography: "{typography.label}"
  nav-tab:
    backgroundColor: "{colors.canvas-dark}"
    textColor: "{colors.text-dark}"
    height: "40px"
    typography: "{typography.body}"
  tool-chip:
    backgroundColor: "{colors.line-dark}"
    textColor: "{colors.text-muted-dark}"
    rounded: "{rounded.md}"
    padding: "1px 6px"
    typography: "{typography.micro}"
  live-pill:
    backgroundColor: "{colors.line-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
    typography: "{typography.label}"
  panel:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "14px 16px"
  input:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.lg}"
    padding: "6px 10px"
    typography: "{typography.body}"
---

# Design System: Marginalia studio

## Overview

**Creative North Star: "The Reading Desk"**

Marginalia's studio is where a person sits down to read what a machine wrote about someone else's code. The desk is the review; everything around it (the bar, the tabs, the sidebar) is furniture that stays out of the way and tells the truth about state. The voice is crisp, high-contrast and technical: firm edges, strong status colors, no ornament. Nothing here is decorative, and nothing is playful.

Where the factory works, the desk turns into a developer tool. A job in progress is shown the way a good tracing or CI tool shows it: a plan on a rail, a mark per step that says done, running or waiting, the tool each action called as a mono chip, and a clock that counts. These live surfaces are built from one small set of primitives (`ui/src/components/ds/`) so a running review, the jobs, the queue and the top bar all speak the same state language.

Density is deliberate. Controls are small and close (14px and 12px type, 6–12px padding), because the job is to hold many reviews in view and move between them fast. Surfaces are flat and separated by one-pixel lines, so hierarchy comes from tone and type weight rather than from shadow. The single loud thing on any screen is a status: a verdict, a count, an unread dot.

**Key Characteristics:**
- Flat surfaces with thin borders; depth is tonal, shadows are rare and reactive.
- Cool graphite neutrals and one signal blue reserved for selection, unread, focus and the main action.
- Status is always double-coded: color plus icon or text, never color alone.
- Dense by default, comfortable on touch: controls reach 44px only on coarse pointers.
- One type voice, the system sans, for the interface and the review text alike. Mono is for code.
- Confirmed rejection: consumer-app playfulness (very round corners, bright color, illustration, cheerful tone).

## Colors

Graphite neutrals and one signal blue, with four status hues. Both themes are composed, not inverted: dark is the daily-driver.

### Primary
- **Signal Blue** (oklch(62.3% 0.214 259.815)): selection, the unread dot, keyboard focus rings and the active-tab rule. The filled primary button uses its stronger sibling **Action Blue** (oklch(54.6% 0.245 262.881)), and there is only one such button in view at a time (Post comment).

### Secondary
- **Changes Red** (oklch(57.7% 0.245 27.325) light / oklch(70.4% 0.191 22.216) dark): "Request changes" verdicts, critical findings, failures.
- **Approved Green** (oklch(59.6% 0.145 163.225) light / oklch(76.5% 0.177 163.223) dark): "Approve" verdicts and the posted-comment check.
- **Important Amber** (oklch(55.5% 0.163 48.998) light / oklch(87.9% 0.169 91.605) dark): "important" findings.

### Run states
Five state hues, one per run state, exposed as `--ok`, `--run`, `--warn`, `--fail`, `--idle` and the classes `text-ok`, `bg-run`, `border-fail/40` and so on. They color marks, dots and edges, never sentences: the words beside them stay in the text roles. **Run** is the signal blue, because a run in progress is a signal. Both themes have their own steps (600 on light, 400 on dark; idle is zinc-500 in both, so idle marks and the rail ahead reach 3:1 on a surface). As text on the surface, run (5.2:1 light) and fail (4.8:1) pass AA; ok and warn do not in light and are never set as text, only as marks and dots. Green as text (added lines in a file chip) uses `--ok-ink` (emerald-700 light, emerald-300 dark). Run-blue text on a run tint uses `--run-ink` (blue-700 light, blue-300 dark; 5.2:1 and 9.1:1), as in the count of a group that waits on you.

### Tertiary
- **Semantic Violet** (oklch(49.1% 0.27 292.581) light / oklch(81.1% 0.111 293.571) dark): the triage label; the only place the app is allowed to be "expressive".

### Neutral
- **Graphite Canvas** (oklch(14.1% 0.005 285.823) dark / oklch(98.5% 0) light): the page.
- **Graphite Surface** (oklch(21% 0.006 285.885) dark / #ffffff light): cards, panels, modals, inputs.
- **Hairline** (oklch(27.4% 0.006 286.033) dark / oklch(92% 0.004 286.32) light): every border and divider.
- **Ink / Bone** (oklch(21% 0.006 285.885) light / oklch(96.7% 0.001 286.375) dark): primary text.
- **Muted Text** (oklch(44.2% 0.017 285.786) light / oklch(70.5% 0.015 286.067) dark): secondary copy, exposed as `--fg-muted` (text-fg-muted); at least 6:1 on the canvas and on cards in both themes.
- **Subtle Mark** (oklch(55.2% 0.016 285.938)): `--fg-subtle`, for icons and non-text marks only (3:1), never for sentences.

### Tokens in code
Each neutral role is one Tailwind class that switches with the theme (`ui/src/index.css`), so a component names the role and never pairs a light and a dark shade by hand:

| Role | Class | Light | Dark |
|---|---|---|---|
| The page | `bg-canvas` | zinc-50 | zinc-950 |
| A card, panel, modal or input | `bg-surface` | white | zinc-900 |
| The header band of a card (a file name over its diff) | `bg-strip` | zinc-50 | zinc-900 |
| A well inside a surface (a chip, inline code) | `bg-sunken` | zinc-100 | zinc-800 |
| Every border and divider | `border-line`, `divide-line` | zinc-200 | zinc-800 |
| The edge of a control | `border-line-strong` | zinc-300 | zinc-700 |
| Secondary sentences | `text-fg-muted` | zinc-600 | zinc-400 |
| Icons and marks only | `text-fg-subtle` | zinc-500 | zinc-500 |

A new neutral role is added there, in both themes, before it is used.

### Named Rules
**The Signal Rule.** Blue is a signal, not a mood. If it is not selection, unread, focus, the one primary action or a run in progress, it is not blue.
**The Double-Code Rule.** A status is never carried by color alone: pair it with an icon, a word or a shape (verdict badges do all three).
**The Muted-Text Rule.** Secondary sentences use `text-fg-muted`; raw `zinc-500` is 3.7–4.1:1 on dark surfaces and fails AA, so it never sets a sentence.

## Typography

**Interface Font:** the system sans stack (`ui-sans-serif, -apple-system, Inter, Segoe UI, system-ui`)
**Mono Font:** `ui-monospace, SF Mono, JetBrains Mono, Menlo`, for code, paths and ids

**Character:** a neutral, native-feeling interface that disappears. The review text is set in the same system sans, with no second face.

### Hierarchy
- **Display** (600, 1.875rem, tight −0.025em): the Home page title only.
- **Headline** (600, 1.5rem, tight −0.025em): a review's title.
- **Title** (500, 1rem): section headings inside a review (real `h2`s wrapping the collapsible triggers) and dialog titles.
- **Body** (400, 0.875rem, 1.43): the interface: buttons, list rows, card text.
- **Label** (400, 0.75rem): metadata, counts, timestamps, keyboard hints.
- **Micro** (mono 400, 0.6875rem / 1rem): tool chips, the full log's stage headings, the counter on a top-bar button. Nothing longer than an identifier.
- **Prose** (400, 1rem, 1.75, measure capped at 80ch): the review text.

### Named Rules
**The One Voice Rule.** Everything speaks in the system sans. Mono is for code, paths and ids, never a costume.
**The Long-Word Rule.** Review text contains unbroken paths and identifiers; prose sets `overflow-wrap: anywhere`, and nothing in a card may push past its border.

## Layout

A **sidebar** (`Sidebar`, ADR 0012) holds the screens: Home, Approvals, Activity, Queue, then each project (its context), Settings at the foot. It is 14rem wide on the canvas with a hairline edge, folds to a 3.5rem rail of icons (kept per browser; counts become dots, labels become tips), and below 768px becomes a drawer (`NavDrawer`) the bar's menu button opens. Folding is one motion: the width eases over `--dur` on `--ease-out` and the page beside it follows, labels and the Projects heading fade on `--dur-fast` (a hairline fades in where the heading was), counts become dots, the fold icon turns over; every icon keeps its place, since both widths share the same padding. The current entry's fill is one shared element that slides to the new entry (`layoutId`). The drawer slides in from the left over a fading scrim. Reduced motion keeps each change without the travel. An entry is a 32px row: the current one on the sunken fill with its icon in run blue; a count that waits on you is a run-tinted micro pill, a count of work a quiet one, running work a breathing dot. `--nav-w` carries its width, so full-width overlays start after it. Beside it, a sticky chrome of two rows (a 3.5rem bar with the bot's state, search and the account, and a 2.5rem strip of open reviews, 3rem on touch, drawn only while a review is open) sits over the body: Home, a page, or a reader on a review (article capped at 80ch). The strip holds what is being read; the sidebar holds where things are; the command palette (⌘K) reaches every review, old ones included. Spacing rhythm is Tailwind's 4px base: 8px inside compact controls, 12px between related items, 16px card padding, 24px page gutters.

The chrome height is a token (`--chrome-h`, `--strip-h`) that grows on coarse pointers, and everything pinned beneath it reads the variable. Open reviews behave like browser tabs: they start at 14rem wide, shrink together as more open, drop to an icon below ~96px, and animate in and out.

## Elevation & Depth

Flat by default. Depth is tonal: canvas, then surface, separated by a one-pixel hairline. Shadows are a response, not a resting state: a card gains `shadow-sm` on hover, and only modal surfaces (command palette, post confirmation) carry a large soft shadow.

### Shadow Vocabulary
- **Hover lift** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): a surface under the pointer.
- **Modal** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): dialogs over a 40–50% black scrim.

### Named Rules
**The Flat-By-Default Rule.** No surface has a resting shadow. If a shadow appears, something is hovered or something is on top.

## Shapes

Moderate, consistent corners: 6px on small marks, 8px on controls and inputs, 12px on cards, panels and modals; full pills only for badges and counters. Borders are 1px hairlines. Never rounder than 12px on a container: very round corners read as a consumer app, which is a confirmed rejection.

## Components

### Buttons
- **Shape:** 8px radius, 6px 12px padding, 14px type (`rounded-lg`).
- **Primary:** Action Blue fill, white text; one per view (Post comment). Disabled at 60% opacity.
- **Secondary:** 1px hairline border on the surface color, no fill change until hover (`zinc-50` / `zinc-800`).
- **Hover / Focus:** hover is a tonal shift only; focus is the native focus ring, plus a 2px Signal Blue ring on text inputs. On coarse pointers every control reaches 44px.

### Stat tiles
- **Style:** a 12px-radius surface with a hairline, a 24px semibold count in the status color and a 12px muted label. The tile is a filter: pressed state fills with a 10% tint of its status hue and a 50% border. A tile at zero is disabled.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Graphite Surface with a hairline; nothing nested inside another card.
- **Shadow Strategy:** see Elevation: hover only.
- **Internal Padding:** 16px (12px in the small size).
- **Content by size:** small shows number, title and verdict icon; medium adds counts and author; large adds branch, an overview and the top findings.

### Inputs / Fields
- **Style:** 8px radius, hairline border, surface fill; the filter field is a bordered row whose whole width is the input.
- **Focus:** border and a 2px ring in Signal Blue at 50%; the command-palette input uses an inset 2px Signal Blue outline.

### Navigation
- **Open-review strip:** a `nav` of links, active one marked with `aria-current` and a 2px top rule in the verdict color (green or red); each carries a state icon (spinner for in progress, clock for waiting, triangle for failed, else the verdict), an unread dot and a close button that appears on hover or when active.
- **Stack line:** a review in a stack opens under one line: its layers bottom to top as chips (verdict icon, `!iid`, the current one outlined in blue), whether the stack can merge, and a toggle for what crosses layers.

### Tool surfaces (`ui/src/components/ds/`)
The pieces every live surface is made of, each defined once:
- **StatusMark:** a 16px state mark. Done is a filled ok disc whose check draws itself; running is an idle track with a turning run arc and a center dot; pending is a dashed idle ring; failed is a filled fail disc with a cross; skipped is a ring with a bar; and `current`, which is not work but a place: a run-blue ring with a filled center, for the chapter being read. Always labelled for screen readers.
- **Chip:** a small labelled fact (a critical path touched, a branch, a ticket) on the sunken fill with a hairline ring; mono for identifiers, words otherwise. Tool names keep their ToolChip.
- **ToolChip / ToolChips:** the tool an action called, in micro mono on the sunken fill with a hairline ring; several show the first three and count the rest.
- **LivePill:** a pill with a state dot, a word and an optional measure (`Running · 2m 19s`). The dot breathes while the thing is live. Used by the top bar, the queue rows and every panel header.
- **Panel / PanelHeader / PanelFooter:** the one container of tool surfaces: a 12px surface with a hairline, header and footer rows separated by hairlines. The border is the elevation.
- **Timeline / TimelineItem:** steps on a vertical rail, the mark on the rail, the rail solid in ok below a step that is done and dashed ahead of the current one.
- **Elapsed:** a duration that keeps counting, in tabular figures.
- **Spinner:** something under way where a mark has no room (inside a button, in a line of text): the running mark's arc in the current text colour. The only loading indicator; no icon-font spinner.
- **SpanBar:** spans on one rounded track, each at its share of the total time and coloured by state, with a 2px gap of track between spans and finished ones alternating two steps of the ok hue so stage boundaries read; a running span carries the shimmer. A job's stages in one bar, or one stage on a run's axis.
- **SeverityBadge / SeverityDot:** how much a finding matters: the word on a badge where there is room, a dot (fail, warn, run, idle) in a dense list, the word kept for screen readers.
- **Kbd:** a key beside its action (`a`, `e`, `d`, `j`, `k`), the typed character in micro mono on the sunken fill.
- **Switch:** an on/off setting: a 36px track (run blue when on, sunken with a strong ring when off) and a knob that slides in 200ms; a button with `role="switch"` and an accessible name. Replaces the checkbox for settings.
- **Input:** the one text field: surface fill, strong hairline, the run ring on focus; a value moved from its saved or default state gets a run-tinted edge.
- **Segmented:** one choice among a few (a filter), a row of segments on the sunken fill; the chosen one sits on the surface with a strong hairline (no shadow) and each may carry a count. A radio group for assistive technology.

**Settings** (`SettingsPage`) is three Panels of rows. Each row puts what the setting is and why on the left (a label and a muted hint) and its control on the right, under it on a narrow screen. *This browser* holds what is kept in the browser and applies at once: the theme (System, Light or Dark, a Segmented; `lib/theme.ts` writes `data-theme` on `<html>`, which the stylesheet and every `dark:` utility read, and an inline script in `index.html` applies it before the first paint) and sounds (a Switch). *The bot* holds what is saved to `settings.json` and read on the next poll: four Inputs with a Default reset where a value differs from `.env`, and the full-diff Switch. *Projects* lists the watched projects read-only with their context and GitLab links. A fixed save bar appears only while something is unsaved, with the count, Discard and the one primary Save.

**The review page** keeps its two panes and is built from the same parts. The header is the title with its verdict and risk, then one meta line (MR number, `@author`, the branch and ticket as Chips, when it was reviewed) and, when the project has a context, the critical paths it touches as Chips. Under it, the before/after panel (folded to its title on a window under 800px tall until a person opens it, and the choice is kept), the "since the previous report" strip, then the tour on the left and the diff on the right. The tour is a **chapter rail** (`ChapterRail` on `Timeline`): every chapter in reading order, the ones read marked done, the one being read marked current and open with its summary and findings, the ones to come named with their worst severity and count; `←` and `→` move through them, their keys written beside the buttons. Over the diff, a **file strip** (`FileStrip`) gives each file of the chapter a chip with its name, whether the review flagged it and its additions and deletions; a click opens that file and brings it up the pane.

**Home opens on a briefing** (`HomeFeed`, ADR 0007 and 0012), the first composition a person sees. Left, the `HomeBriefing`: one Display line whose greeting is muted so the count leads ("Good evening, Arnaud. 2 things need you."), one sentence on what changed since you last looked, then only the notes that stand out (spend well above a usual day, a failure that repeats, a backlog, a project with no context), each a line with its mark and the way to act on it; a quiet day has no notes and no card saying so. Under it *Needs you*, one list in the review-row rhythm ranked by what matters (proposed comments, failures, drafts, then reviews with critical findings, high risk, then the usual turns), every row saying why; then *Running now*. Right, from the top, `HomeAside`: three Panels for the bot's day (Today's budget and counts, the next steps of the queue, the latest jobs), each with a footer that leads to its page. With nothing to act on and nothing running, those three sit side by side under the briefing. Every job by day is the **Activity** page (`JobList`); the full queue is the **Queue** page.

The **approvals inbox** (`ApprovalsPage`, `InboxList`, `ProposalPane`) is the third: a list of proposals under their MR on the left (a SeverityDot, the title, the file and line; the selected one on a 10% run fill with a run ring), and the selected proposal in full on the right (MR, SeverityBadge, title, path, critical paths, the explanation, the comment, editable), its actions in a footer with their keys. The one primary button in view is Add to review; Add goes through the post preview. After a decision the next proposal is selected; under 1024px the pane sits under the list.

Home and the reader speak the same language: a review row is the unread dot, the MR number in micro mono, the title, state pills, findings as SeverityDots with their counts, risk when it is worth weighing, the verdict and the age, with a chevron on hover and a 10% run wash when it arrives; a group's count is a micro pill (run when it waits on you). The reader keeps its layout; its before/after is one panel split by a hairline, each side named by a dot (idle before, ok after), and the tour's progress is a row of run segments.

The **job trace** (`JobList`, `JobRow`, `JobTrace`) is the second composition: a Segmented filter, jobs under day headings, each row a StatusMark, its target and state, its SpanBar, when, how long and the cost; a row opens in place into a waterfall of its stages on the run's own time axis (ticks at quarters), with the command, cost, turns and tokens and the way to what it was about.

The **queue** (`QueuePanel` on Home) is read for what comes next. A status line carries the LivePill, the workers, the measures and today's budget as one meter (`BudgetMeter`, its breakdown folded under it, the reached state always said). Under it a **trace** (`QueueTrace`) puts the line on one clock: the last hour, a run-blue line at now, then the forecast on the sunken fill (`lib/queueForecast.ts`), with one lane per project; a poll that found nothing is a tick, a task that did something a bar at its length in its state hue, a forecast slot dashed, the next poll a dashed line; a bar opens its task. Then two lists: *Now and next* (running, waiting with when each should start, the next poll from the bot's status) and *Ended*, where the polls that found nothing fold into one line. A forecast is said only when finished tasks back it.

The **run plan** (`RunPlan` inside `RunPanel`) is the reference composition: a Panel whose header names the run and carries its LivePill, a Timeline of the run's stages with their step count, tool chips and time, the stage in progress unfolding its last three actions (the newest on the sunken fill) as they slide in, the full log one click away, and a footer with the position (`Running · 4 of 5`) and the time and cost. Time and position are said once each: the pill holds the time, the footer the position.

### Dialogs
Command palette and post confirmation are true modal dialogs: focus moves in, Tab wraps, Escape closes and focus returns to the opener. The confirmation puts focus on Cancel, the safe action.

### Motion

Motion explains state and continuity, and stays short. Its tokens are `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`, exponential), `--dur-fast` (150ms) and `--dur` (220ms) in CSS, and the same values as presets in `ui/src/lib/motion.ts` (`arrive`: a new line slides up 4px and fades in; `unfold`: a section opens in its own height). Live state has three CSS utilities: `live-ping` (a ring grows out of a live dot), `mark-turn` (a running arc goes round) and `mark-draw` (a check draws itself); each has a reduced-motion path that keeps the state. Cards glide between sizes with a layout animation (0.5s, `cubic-bezier(0.4, 0, 0.2, 1)`); tabs grow in and out over 0.22s; extra card content fades in only once the card is nearly in place. With `prefers-reduced-motion`, travel disappears (instant resize, no smooth scroll, spinners become a soft pulse) while state changes and opacity stay.

### Browser surfaces
What the browser draws carries the studio: text selection in the run blue at 30%, thin scrollbars on the strong hairline, and one focus ring (2px run blue, 2px offset) for every focusable element.

### Sound

The studio answers in sound as well as on screen (`ui/src/lib/sounds.ts`), so a person reading another tab still knows when something happens. The sounds follow the voice: short (under 0.4s), quiet, made of plain tones, never a jingle. Each kind of moment has one sound, the same everywhere:

- **Arrive**: two soft rising notes, a new MR in the list.
- **Done**: a short major arpeggio, a review or a triage ready.
- **Comment**: a light double knock, a reviewer wrote on my MR.
- **Failed**: two low falling notes, a run that needs a person (not one retried on its own).
- **Success / Error**: how an action of mine ended, played with its toast.
- **Sent**: a quick upward sweep, a review or replies gone to GitLab.

Sound only backs up what the screen says: nothing is said by sound alone. Nothing plays for what was there when the page opened, nor before the person touched the page. Sounds are on by default and switched off per browser in Settings.

## Voice

The words are part of the brand. The studio says what happened and what to do, in plain words a teammate would use: "The MR branch moved since the triage: re-run it", not "Error 409: conflict". A message names the thing (the MR, the branch, the check) and, when something failed, the next step. No exclamation marks, no cheer, no blame. Errors from git or GitLab are kept whole where a person may need them, under the plain sentence, never instead of it.

## Do's and Don'ts

### Do:
- **Do** use `text-fg-muted` for secondary sentences and `text-fg-subtle` only for icons.
- **Do** pair every status color with an icon or word.
- **Do** keep controls compact for mouse and let `touch-target` raise them to 44px on coarse pointers.
- **Do** wrap any new modal in the shared focus handling (`useModalFocus`) and scroll lock.
- **Do** give any new animation a `prefers-reduced-motion` path that keeps the state change.
- **Do** use the neutral role classes (`bg-surface`, `border-line`, …) rather than a `zinc-*` and `dark:zinc-*` pair.
- **Do** give a new kind of moment a sound only if a person would want to hear it from another tab.

### Say it once
A piece of information appears in one place, the one where it is read. A badge that repeats its group's heading, a "nothing changed" line, a card announcing there is nothing to do, a label naming what the element plainly is ("Comment" over a comment), a title the report repeats under the page's own: each is left out. An empty state is shown only where a person would otherwise wonder.

### Don't:
- **Don't** make it playful: no very round corners, bright decorative color, illustration or cheerful copy (the confirmed rejection).
- **Don't** add a resting shadow, a gradient, or a glass surface.
- **Don't** use blue for anything but selection, unread, focus and the one primary action.
- **Don't** set sentences in `zinc-500` on dark surfaces.
- **Don't** nest cards, or let long identifiers push past a container's border.
- **Don't** play a sound for something the screen does not also show, or for every click.
