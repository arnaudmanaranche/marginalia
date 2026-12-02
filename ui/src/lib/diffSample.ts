import type { DiffFile, DiffLine } from './api';

// What a changed file looks like, for the loading skeleton to measure (never shown as content).
// Typical lengths on purpose: a sample far from real data makes the page jump when it arrives.
const line = (t: DiffLine['t'], n: number, length: number): DiffLine => ({ t, old: t === 'add' ? null : n, new: t === 'del' ? null : n, text: 'x'.repeat(length) });

export const DIFF_SAMPLE: DiffFile[] = [{
  path: 'path/to/changed-file',
  oldPath: null,
  status: 'modified',
  additions: 6,
  deletions: 3,
  omitted: false,
  lines: [
    { t: 'hunk', text: '@@ -10,14 +10,17 @@ context of the change' },
    ...[58, 82, 40, 66, 91, 74, 35, 52, 86, 61, 44, 78].map((n, i) => line(i % 4 === 1 ? 'del' : i % 4 === 2 ? 'add' : 'ctx', 10 + i, Math.round(n / 1.5))),
  ],
}];
