import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settled } from '../dist/src/approvals.js';

const state = (over = {}) => ({ reviewed: true, decision: null, drafts: 0, myActivityAt: '2026-12-02T19:00:00Z', lastPushAt: null, authorActivityAt: null, ...over });

test('a review I sent after the report settles it, until the author pushes or answers', () => {
  assert.equal(settled(state(), '2026-12-02T18:00:00Z'), true);
  assert.equal(settled(state(), '2026-12-03T13:00:00Z'), false);
  assert.equal(settled(state({ lastPushAt: '2026-12-03T12:00:00Z' }), '2026-12-02T18:00:00Z'), false);
  assert.equal(settled(state({ drafts: 1 }), '2026-12-02T18:00:00Z'), false);
  assert.equal(settled(null, '2026-12-02T18:00:00Z'), false);
});

test('an approval settles it for good, even with a push and a new report after it', () => {
  const approved = state({ decision: 'approved', lastPushAt: '2026-12-03T12:00:00Z', authorActivityAt: '2026-12-03T14:00:00Z' });
  assert.equal(settled(approved, '2026-12-03T13:00:00Z'), true);
  // A comment still pending is mine to send: it is not settled yet.
  assert.equal(settled({ ...approved, drafts: 2 }, '2026-12-03T13:00:00Z'), false);
});
