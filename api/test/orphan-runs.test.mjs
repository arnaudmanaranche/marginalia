import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { orphansOf, trackedReviews } from '../dist/src/orphan-runs.js';
import { archiveOrphans, findOrphans } from '../dist/src/orphan-runs-store.js';
import { runId, saveTrace } from '../dist/src/run-journal.js';
import { finishTrace, startTrace } from '../dist/src/run-trace.js';

const run = (fileSlug, at, outcome, kind = 'review') => {
  const t = startTrace({ id: runId(at, kind), slug: `web/${fileSlug}`, project: 'web', iid: null, kind, command: 'marginalia', at });
  return outcome ? finishTrace(t, outcome, at, outcome === 'failed' ? 'Interrupted' : undefined) : t;
};

test('an orphan has no report, is not tracked, and its latest run failed', () => {
  const failed = { startedAt: '2026-11-25T09:00:00Z', outcome: 'failed', error: 'boom' };
  const entry = (review, over = {}) => ({ project: 'web', review, runs: 1, hasReport: false, latest: failed, ...over });
  const tracked = trackedReviews([{ project: 'web', reviewPath: '/data/reviews/web/own-tracked.md' }, { project: 'web' }]);
  const orphans = orphansOf([
    entry('own-gone'), entry('own-tracked'), entry('with-report', { hasReport: true }), entry('_context'),
    entry('passed', { latest: { ...failed, outcome: 'reviewed' } }), entry('running', { latest: { ...failed, outcome: 'running' } }), entry('empty', { latest: null }),
    entry('older', { latest: { ...failed, startedAt: '2026-11-10T09:00:00Z' } }),
  ], tracked);
  assert.deepEqual(orphans.map((o) => [o.slug, o.error]), [['web/own-gone', 'boom'], ['web/older', 'boom']]);
});

test('archiving moves an orphan out of the journal, and leaves anything else where it is', async () => {
  const base = await mkdtemp(join(tmpdir(), 'cleanup-'));
  const root = join(base, 'runs');
  const reviewsDir = join(base, 'reviews', 'web');
  const archiveDir = join(base, 'archive');
  await mkdir(reviewsDir, { recursive: true });
  await saveTrace(run('own-gone', '2026-11-25T09:00:00.000Z', 'failed'), root);
  await saveTrace(run('feat-a', '2026-11-25T10:00:00.000Z', 'failed'), root);
  await writeFile(join(reviewsDir, 'feat-a.md'), '# A');
  const projects = [{ key: 'web', reviewsDir }];

  assert.deepEqual((await findOrphans(projects, [], { root })).map((o) => o.slug), ['web/own-gone']);
  const archived = await archiveOrphans(['web/own-gone', 'web/feat-a'], projects, [], { root, archiveDir, now: new Date('2026-12-03T12:00:00Z') });
  assert.deepEqual(archived, ['web/own-gone']);
  assert.deepEqual(await readdir(join(root, 'web')), ['feat-a']);
  assert.ok((await readdir(join(archiveDir, '2026-12-03', 'runs', 'web', 'own-gone'))).some((n) => n.endsWith('-review.json')));
  assert.deepEqual(await findOrphans(projects, [], { root }), []);
});
