import { mkdir, rename } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { DATA_DIR } from './config.ts';
import { fileExists } from './paths.ts';
import { reviewDirs, traceIdsIn } from './run-dirs.ts';
import { RUNS_DIR, readTrace } from './run-journal.ts';
import { timeId } from './safe-id.ts';
import { orphansOf, trackedReviews, type JournalEntry } from './orphan-runs.ts';

// Cleanup's reads and moves (orphan-runs.ts decides). Archiving moves an orphan's directory out of
// the journal into <data>/archive/<day>/runs/<project>/<review>: gone from the studio, and put back
// by moving it back. Nothing is deleted.
export const ARCHIVE_DIR = join(DATA_DIR, 'archive');

type Project = { key: string; reviewsDir: string };
type Mr = { project: string; reviewPath?: string | null };

export async function findOrphans(projects: Project[], mrs: Mr[], { root = RUNS_DIR } = {}) {
  const byKey = new Map(projects.map((p) => [p.key, p]));
  const entries: JournalEntry[] = await Promise.all((await reviewDirs(root, [...byKey.keys()])).map(async ({ project, review, dir }) => {
    const ids = await traceIdsIn(dir);
    const latest = ids[0] ? await readTrace(project, review, ids[0], root) : null;
    return { project, review, runs: ids.length, latest, hasReport: await fileExists(join(byKey.get(project)!.reviewsDir, `${review}.md`)) };
  }));
  return orphansOf(entries, trackedReviews(mrs));
}

// Archives the `slugs` that are orphans now; one that is not (a run started, the MR came back) stays.
export async function archiveOrphans(slugs: string[], projects: Project[], mrs: Mr[], { root = RUNS_DIR, archiveDir = ARCHIVE_DIR, now = new Date() } = {}) {
  const orphans = new Set((await findOrphans(projects, mrs, { root })).map((o) => o.slug));
  const day = now.toISOString().slice(0, 10);
  const archived: string[] = [];
  for (const slug of new Set(slugs)) {
    if (!orphans.has(slug)) continue;
    const [project, review] = [slug.slice(0, slug.indexOf('/')), slug.slice(slug.indexOf('/') + 1)];
    let to = join(archiveDir, day, 'runs', project, review);
    // Archived once already today: this one keeps its own folder.
    if (await fileExists(to)) to = `${to}-${timeId(now.toISOString())}`;
    await mkdir(dirname(to), { recursive: true });
    await rename(join(root, project, review), to);
    archived.push(slug);
  }
  return archived;
}
