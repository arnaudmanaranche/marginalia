import type { ComponentEntry } from './types';
import * as play from './playgrounds';

// Every component the site documents, in the order of its sidebar: actions and fields, then marks and
// facts, then the containers they sit in.
export const COMPONENTS: ComponentEntry[] = [
  {
    id: 'button', name: 'Button', source: 'components/ui/Button.tsx', playground: play.button,
    summary: 'An action, in four weights and two sizes.',
    detail: 'Only one primary button is in view at a time. Controls are compact for a mouse and grow to 44px on touch screens.',
    examples: [
      { file: 'button-variants' },
      { file: 'button-sizes', title: 'Sizes', text: 'Small sits in rows and footers, medium everywhere else.' },
      { file: 'button-icons', title: 'Icons and progress', text: 'Icons are 16px beside medium text and 14px beside small. An action under way is disabled and shows a Spinner.' },
    ],
  },
  { id: 'input', name: 'Input', source: 'components/ds/Input.tsx', playground: play.input, summary: 'The one text field.', detail: 'A value moved from its saved or default state is marked with changed, a blue edge that shows what a person touched.', examples: [{ file: 'input-states' }] },
  { id: 'switch', name: 'Switch', source: 'components/ds/Switch.tsx', playground: play.switchControl, summary: 'A setting that is on or off, and applies at once.', examples: [{ file: 'switch-setting' }] },
  { id: 'segmented', name: 'Segmented', source: 'components/ds/Segmented.tsx', summary: 'One choice among a few: a filter or a view.', detail: 'Assistive technology reads it as a radio group.', examples: [{ file: 'segmented-filter' }] },
  { id: 'tooltip', name: 'Tooltip', source: 'components/ds/TipLayer.tsx', summary: 'The name of an icon-only control, on hover or keyboard focus.', detail: 'One TipLayer serves the whole page: any element with data-tip gets a tooltip. The control keeps its aria-label, and Escape dismisses the tip.', examples: [{ file: 'tooltip-icons' }] },
  { id: 'tip', name: 'Tip', source: 'components/ds/Tip.tsx', summary: 'Words that explain themselves on hover, focus or tap.', detail: 'For text that is not a control. TipLayer draws the tip, and a screen reader gets it as a description.', examples: [{ file: 'tip-words' }] },
  { id: 'toast', name: 'Toast', source: 'lib/toast.ts', summary: 'What happened to an action, said once it ended.', detail: 'Sonner, with a short sound for each outcome.', examples: [{ file: 'toast-outcomes' }] },
  { id: 'badge', name: 'Badge', source: 'components/ui/Badge.tsx', playground: play.badge, summary: 'A status in a word, on a tint of its color.', detail: 'A badge never carries an icon: the word says the status and the color backs it up.', examples: [{ file: 'badge-tones' }, { file: 'badge-link', title: 'As a link', text: 'badgeClass gives the same shape to any element.' }] },
  { id: 'verdict-badge', name: 'Verdict badge', source: 'components/VerdictBadge.tsx', playground: play.verdict, summary: 'The verdict of a review: approve or request changes.', detail: 'A review with any other verdict has no badge.', examples: [{ file: 'verdict-badge-list' }, { file: 'verdict-badge-compact', title: 'Compact', text: 'An icon alone for dense rows. The word stays for screen readers.' }] },
  { id: 'risk-badge', name: 'Risk badge', source: 'components/RiskBadge.tsx', summary: 'How much attention an MR deserves.', detail: 'A low risk has no badge: there is nothing to weigh. The reason, when there is one, shows on hover.', examples: [{ file: 'risk-badge-levels' }] },
  { id: 'severity', name: 'Severity', source: 'components/ds/Severity.tsx', summary: 'How much a finding matters.', detail: 'Critical and important get a badge, suggestion and info a plain word. In a dense list, a dot sits beside the title.', examples: [{ file: 'severity-levels' }] },
  { id: 'chip', name: 'Chip', source: 'components/ds/Chip.tsx', playground: play.chip, summary: 'A small labelled fact: a critical path, a branch, a ticket.', detail: 'Identifiers are set in mono, words are not.', examples: [{ file: 'chip-facts' }] },
  { id: 'tool-chip', name: 'Tool chip', source: 'components/ds/ToolChip.tsx', summary: 'The tool an agent called.', detail: 'ToolChips names the first three and counts the rest.', examples: [{ file: 'tool-chip-list' }] },
  { id: 'live-pill', name: 'Live pill', source: 'components/ds/LivePill.tsx', playground: play.livePill, summary: 'Where something stands right now.', detail: 'A dot in the color of its state, a word, and a measure when there is one.', examples: [{ file: 'live-pill-states' }] },
  { id: 'status-mark', name: 'Status mark', source: 'components/ds/StatusMark.tsx', playground: play.statusMark, summary: 'The state of a step, a job or a run, drawn the same everywhere.', examples: [{ file: 'status-mark-states' }, { file: 'status-mark-sizes', title: 'Sizes', text: 'The mark is 16px by default and scales to any size.' }] },
  { id: 'spinner', name: 'Spinner', source: 'components/ds/Spinner.tsx', summary: 'Something under way where a status mark has no room.', detail: 'It takes the color of the text around it.', examples: [{ file: 'spinner-inline' }] },
  { id: 'elapsed', name: 'Elapsed', source: 'components/ds/Elapsed.tsx', summary: 'A duration that keeps counting until its end is known.', examples: [{ file: 'elapsed-clock' }] },
  { id: 'span-bar', name: 'Span bar', source: 'components/ds/SpanBar.tsx', summary: 'The stages of a job on one track, each at its share of the time.', detail: 'Hover a span to read its timing.', examples: [{ file: 'span-bar-job' }, { file: 'span-bar-failed', title: 'A failed stage', text: 'height sets how thick the track is.' }] },
  { id: 'timeline', name: 'Timeline', source: 'components/ds/Timeline.tsx', summary: 'Steps on a vertical rail.', detail: 'The rail is solid behind a finished step and dashed ahead of the current one.', examples: [{ file: 'timeline-run' }] },
  { id: 'panel', name: 'Panel', source: 'components/ds/Panel.tsx', summary: 'The container of every tool surface: a header, a body and a footer.', detail: 'A one-pixel line sets it apart, never a shadow.', examples: [{ file: 'panel-run' }] },
  { id: 'code-block', name: 'Code block', source: 'components/CodeBlock.tsx', summary: 'Code from a review, with its language and a copy button.', detail: 'A diff also counts its added and removed lines.', examples: [{ file: 'code-block-diff' }] },
];
