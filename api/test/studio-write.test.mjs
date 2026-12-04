// The studio's write path against an in-memory GitLab: the routes are the real ones, GitLab is
// the second adapter of lib/gitlab-api.mjs's interface.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = await mkdtemp(join(tmpdir(), 'marginalia-write-'));
Object.assign(process.env, {
  MR_REVIEW_BOT_SKIP_CONFIG_CHECK: '1', MARGINALIA_DB: ':memory:', MARGINALIA_HOME: home, ALLOW_POSTING: 'true',
  GITLAB_BASE_URL: 'https://git.example.com', GITLAB_USERNAME: 'me', GITLAB_TOKEN: 't', GITLAB_PROJECT_ID: 'group/demo', REPO_LOCAL_PATH: home,
});
const { PROJECTS } = await import('../dist/src/projects.js');
const { createApp } = await import('../dist/src/http/app.js');
const { memoryGitlab } = await import('./support/memory-gitlab.mjs');
const { posted: postedRecord } = await import('../dist/src/posted.js');
const { saveState } = await import('../dist/src/state.js');

const key = PROJECTS[0].key;
const SLUG = `${key}/feat-x`;
const HOST = 'localhost:4477';
let fake;
let app;

before(async () => {
  fake = memoryGitlab({ diffLines: { 'a.js': [2] } });
  app = createApp({ hosts: () => new Set([HOST]), gitlab: fake.gitlab });
  const entry = (iid, kind, name) => ({ project: key, iid, kind, title: 'T', web_url: `https://git.example.com/mr/${iid}`, reviewPath: join(PROJECTS[0].reviewsDir, `${name}.md`) });
  await writeFile(join(home, 'status.json'), JSON.stringify({ mrs: [entry(7, 'review', 'feat-x'), entry(8, 'review', 'feat-z'), entry(9, 'comments', 'feat-y')] }));
});

const post = (path, body) => app.request(`http://${HOST}${path}`, { method: 'POST', headers: { host: HOST, 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('an inline comment becomes a draft on its line, and is recorded once', async () => {
  const res = await post('/api/post', { slug: SLUG, commentId: 'c1', body: 'use const', path: 'a.js', line: 2 });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).inline, true);
  assert.equal(fake.drafts.length, 1);
  assert.equal((await post('/api/post', { slug: SLUG, commentId: 'c1', body: 'use const', path: 'a.js', line: 2 })).status, 409);
});

test('a line outside the diff falls back to a general comment that names the file', async () => {
  const res = await post('/api/post', { slug: SLUG, commentId: 'c2', body: 'rename this', path: 'a.js', line: 99 });
  assert.equal(res.status, 200);
  const info = await res.json();
  assert.equal(info.inline, false);
  assert.match(fake.drafts.at(-1).note, /^`a\.js:99`\n\nrename this/);
});

test('submitting publishes the drafts as one review and approves', async () => {
  const res = await post('/api/submit-review', { slug: SLUG, action: 'approve', summary: 'Looks good' });
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()), { submitted: 2, summary: true, action: 'approve' });
  assert.equal(fake.drafts.length, 0);
  assert.equal(fake.reviews.at(-1).drafts, 3);
  assert.deepEqual(fake.approvedBy, ['me']);
  const posted = Object.values(postedRecord.all());
  assert.ok(posted.every((p) => p.state === 'published' && /#note_\d+$/.test(p.url)));
});

test('an unknown review id is refused', async () => {
  assert.equal((await post('/api/submit-review', { slug: `${key}/nope`, action: 'comment' })).status, 404);
});

test('an approval refused because the head moved still reports the published comments', async () => {
  await saveState(PROJECTS[0], { 8: 'stale', mineComments: {}, stackBelow: {} });
  await post('/api/post', { slug: `${key}/feat-z`, commentId: 'c1', body: 'one thing' });
  const res = await post('/api/submit-review', { slug: `${key}/feat-z`, action: 'approve' });
  assert.equal(res.status, 502);
  assert.match((await res.json()).error, /^Comments published, but the approval failed/);
  assert.equal(fake.drafts.length, 0);
  assert.deepEqual(fake.approvedBy, ['me']);
});

test('on my own MR a reply goes up as a draft in the reviewer thread, once', async () => {
  const threadId = fake.seedThread({ body: 'why not a map?', path: 'a.js', line: 2 });
  const body = { slug: `${key}/feat-y`, threadId, body: 'Fixed.', resolve: true };
  const res = await post('/api/replies', body);
  assert.equal(res.status, 200);
  assert.equal(fake.drafts.at(-1).in_reply_to_discussion_id, threadId);
  assert.equal((await post('/api/replies', body)).status, 409);
  assert.equal((await post('/api/replies', { ...body, threadId: 'deadbeefdeadbeef', slug: `${key}/feat-y` })).status, 404);
});

test('where an MR stands is read through the adapter, with the optional reads failing soft', async () => {
  const { fetchReviewState } = await import('../dist/src/mr-state.js');
  const broken = { ...fake.gitlab, listReviewers: async () => { throw new Error('boom'); }, getApprovals: async () => { throw new Error('boom'); } };
  const state = await fetchReviewState(PROJECTS[0], { iid: 7, author: 'alice' }, broken);
  assert.ok(state.computedAt);
});

test('a local studio has no one signed in: /api/me is an empty object, not the app page', async () => {
  const res = await app.request(`http://${HOST}/api/me`, { headers: { host: HOST } });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {});
});

test('a draft GitLab kept after a lost answer is adopted at once, so it is recorded and never created twice', async () => {
  const create = fake.gitlab.createDraftNote;
  fake.gitlab.createDraftNote = async (...args) => { await create(...args); throw new Error('timeout'); };
  const lost = await post('/api/post', { slug: SLUG, commentId: 'c10', body: 'lost answer' });
  fake.gitlab.createDraftNote = create;
  assert.equal(lost.status, 200);
  const kept = fake.drafts.filter((d) => d.note === 'lost answer');
  assert.equal(kept.length, 1);
  assert.equal((await lost.json()).draftId, kept[0].id);
  assert.equal((await post('/api/post', { slug: SLUG, commentId: 'c10', body: 'lost answer' })).status, 409);
});

test('a draft left on GitLab and recorded nowhere is reused when its comment is added', async () => {
  await fake.gitlab.createDraftNote(null, 7, 'left over');
  const res = await post('/api/post', { slug: SLUG, commentId: 'c13', body: 'left over' });
  assert.equal(res.status, 200);
  assert.equal(fake.drafts.filter((d) => d.note === 'left over').length, 1);
});

test('two comments with the same words are two drafts', async () => {
  const first = await post('/api/post', { slug: SLUG, commentId: 'c11', body: 'same words' });
  const second = await post('/api/post', { slug: SLUG, commentId: 'c12', body: 'same words' });
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.equal(fake.drafts.filter((d) => d.note === 'same words').length, 2);
});

test('a draft at another line is not adopted for this line', async () => {
  await fake.gitlab.createInlineDraftNote(null, 7, 'same text', 'a.js', 2);
  const res = await post('/api/post', { slug: SLUG, commentId: 'c14', body: 'same text', path: 'a.js', line: 99 });
  assert.equal(res.status, 200);
  assert.equal(fake.drafts.filter((d) => d.note.includes('same text')).length, 2);
});

test('an inline draft GitLab kept after a lost answer is adopted, not doubled by the general fallback', async () => {
  const inline = fake.gitlab.createInlineDraftNote;
  fake.gitlab.createInlineDraftNote = async (...args) => { await inline(...args); throw new Error('timeout'); };
  const res = await post('/api/post', { slug: SLUG, commentId: 'c15', body: 'inline lost', path: 'a.js', line: 2 });
  fake.gitlab.createInlineDraftNote = inline;
  assert.equal(res.status, 200);
  assert.equal((await res.json()).inline, true);
  assert.equal(fake.drafts.filter((d) => d.note.includes('inline lost')).length, 1);
});

test('when the drafts cannot be listed nothing is created: one may already be there', async () => {
  const list = fake.gitlab.listDraftNotes;
  fake.gitlab.listDraftNotes = async () => { throw new Error('down'); };
  const res = await post('/api/post', { slug: SLUG, commentId: 'c16', body: 'unlisted' });
  fake.gitlab.listDraftNotes = list;
  assert.equal(res.status, 502);
  assert.equal(fake.drafts.filter((d) => d.note === 'unlisted').length, 0);
});
