import { basename } from 'node:path';

// Cleanup (GLOSSARY): which runs of the journal are orphans. A review directory is one when the
// review has no report, the bot no longer tracks it, and its latest run failed: nothing will run it
// again, yet that failure would wait on Home forever. Pure: the journal and the status are passed in.

export interface JournalEntry {
  project: string;
  review: string;
  runs: number;
  hasReport: boolean;
  latest: { startedAt: string; outcome: string; error?: string | null } | null;
}

// The reviews the bot tracks, as `<project>/<review>`, from the status' MRs.
export const trackedReviews = (mrs: { project: string; reviewPath?: string | null }[]) =>
  new Set(mrs.filter((m) => m.reviewPath).map((m) => `${m.project}/${basename(m.reviewPath!, '.md')}`));

// The orphans, newest first. A directory starting with `_` is a project's own (Understand), never one.
export function orphansOf(entries: JournalEntry[], tracked: ReadonlySet<string>) {
  return entries
    .filter((e) => !e.review.startsWith('_') && !e.hasReport && !tracked.has(`${e.project}/${e.review}`) && e.latest?.outcome === 'failed')
    .map((e) => ({ slug: `${e.project}/${e.review}`, project: e.project, runs: e.runs, lastRunAt: e.latest!.startedAt, error: e.latest!.error ?? null }))
    .sort((a, b) => b.lastRunAt.localeCompare(a.lastRunAt));
}
