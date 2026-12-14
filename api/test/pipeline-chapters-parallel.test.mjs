// A review's chapters are read side by side: with the longest map seen (eight chapters), the chapter phase
// takes about as long as one chapter, not one per round of a few. A fake `claude` that answers each
// chapter after about a fixed time (fixtures/fake-claude-timed.mjs) stands in for the agents.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { git as gitIn } from './support/git-repo.mjs';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glMr } from './support/fixtures.mjs';

const CHAPTERS = 8;
const CHAPTER_MS = 800;

const here = dirname(fileURLToPath(import.meta.url));
const tmp = await mkdtemp(join(tmpdir(), 'marginalia-parallel-'));
const repo = join(tmp, 'repo');
const git = (...args) => gitIn(repo, ...args);
await mkdir(join(repo, 'src'), { recursive: true });
git('init', '-q', '-b', 'develop', '--template=');
await writeFile(join(repo, 'README.md'), '# Parts\n');
git('add', '-A');
git('commit', '-qm', 'base');
git('update-ref', 'refs/remotes/origin/develop', 'HEAD');
git('checkout', '-qb', 'feat/parts');
for (let i = 1; i <= CHAPTERS; i++) await writeFile(join(repo, `src/part-${i}.mjs`), `export const part${i} = () => ${i};\n`);
git('add', '-A');
git('commit', '-qm', 'parts');

const server = createServer((req, res) => { res.setHeader('content-type', 'application/json'); res.end('[]'); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
after(() => server.close());

const fake = join(here, 'fixtures', 'fake-claude-timed.mjs');
Object.assign(process.env, {
  MR_REVIEW_BOT_SKIP_CONFIG_CHECK: '1', MARGINALIA_DB: ':memory:', MARGINALIA_HOME: join(tmp, 'home'),
  CLAUDE_BIN: fake, FAKE_CHAPTERS: String(CHAPTERS), FAKE_CHAPTER_MS: String(CHAPTER_MS),
  GITLAB_BASE_URL: `http://127.0.0.1:${server.address().port}`, GITLAB_TOKEN: 't', GITLAB_USERNAME: 'me', GITLAB_PROJECT_ID: 'group/demo',
});
const { stagedReview } = await import('../dist/src/pipeline/review.js');
const { followRun } = await import('../dist/src/run-tracker.js');
const { buildShape } = await import('../dist/src/findings.js');

const project = { key: 'demo', encodedId: encodeURIComponent('group/demo'), worktreeDir: repo, repoPath: repo, reviewsDir: join(tmp, 'reviews') };
const mr = glMr(8, { title: 'feat: eight parts', description: 'Parts.', source_branch: 'feat/parts', target_branch: 'develop', project, web_url: null });

test('eight chapters are reviewed side by side, in about the time of one', async () => {
  const outputPath = join(project.reviewsDir, 'feat-parts.md');
  const run = await followRun(mr, { kind: 'review', command: 'marginalia', outputPath });
  const out = await stagedReview({ mr, run, outputPath, settings: null });
  const trace = await run.finish('reviewed');

  const chapters = trace.stages.filter((s) => s.id.startsWith('chapter-'));
  assert.deepEqual(chapters.map((s) => `${s.id}:${s.state}`), Array.from({ length: CHAPTERS }, (_, i) => `chapter-${i + 1}:done`));
  const phaseMs = Math.max(...chapters.map((s) => Date.parse(s.endedAt))) - Math.min(...chapters.map((s) => Date.parse(s.startedAt)));
  console.log(`chapter phase: ${phaseMs} ms for ${CHAPTERS} chapters of ${CHAPTER_MS} ms each (${(phaseMs / CHAPTER_MS).toFixed(2)}x one chapter)`);

  // The chapters finish in reverse order; the report still holds every chapter and finding whole, in
  // chapter order, as a review of one chapter at a time would.
  const data = JSON.parse(out.findingsRaw);
  const parts = Array.from({ length: CHAPTERS }, (_, i) => i + 1);
  assert.deepEqual(data.findings, parts.map((n) => ({ id: `part-${n}`, severity: 'suggestion', title: `Part ${n} has no test`, body: 'No test.', path: `src/part-${n}.mjs`, line: 1, comment: 'A test would help.', proof: 'static' })));
  assert.deepEqual(data.tour, parts.map((n) => ({ title: `Part ${n}`, summary: `Adds part ${n}.\n\nVerified: Read it.`, files: [`src/part-${n}.mjs`], findings: [`part-${n}`] })));
  assert.deepEqual(data.overview, { before: 'The parts did nothing.', after: 'Each part does one thing.' });
  assert.equal(buildShape({ markdown: out.content, findingsRaw: out.findingsRaw }).source, 'json');
  if (process.env.PERF_REPORT_OUT) await writeFile(process.env.PERF_REPORT_OUT, out.findingsRaw);

  // Every chapter was being reviewed at once: at its start, none had ended yet.
  const peak = Math.max(...chapters.map((s) => chapters.filter((o) => o.startedAt <= s.startedAt && o.endedAt > s.startedAt).length));
  assert.equal(peak, CHAPTERS, `at most ${peak} chapters were reviewed at once`);
  // One round of chapters, plus the time to start the agents; two rounds or more is a bottleneck.
  assert.ok(phaseMs < CHAPTER_MS * 1.5, `the chapter phase took ${phaseMs} ms, ${(phaseMs / CHAPTER_MS).toFixed(2)} chapters long`);
});
