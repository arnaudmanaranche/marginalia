import { describe, expect, it } from 'vitest';
import type { Job, MyState, ReviewItem } from './api';
import type { Proposal } from './approvalsApi';
import { failuresNeedingYou, proposalsNeedingYou, reviewsNeedingYou, runningNow } from './feed';

const state = (over: Partial<MyState> = {}): MyState => ({ requested: false, decision: null, reviewed: false, drafts: 0, myActivityAt: null, lastPushAt: null, authorActivityAt: null, peerActivityAt: null, unresolved: 0, computedAt: 'x', ...over } as MyState);
const review = (slug: string, myState: MyState | null, over: Partial<ReviewItem> = {}) => ({ slug, kind: 'review', tracked: true, myState, ...over } as ReviewItem);
const job = (slug: string, outcome: Job['outcome'], transient = false, id = slug) => ({ id, slug, outcome, failure: outcome === 'failed' ? { kind: 'x', transient, title: 't', advice: '' } : null } as Job);

describe('the feed', () => {
  it('lists the turns that wait on me, most pressing first, and nothing that waits on others', () => {
    const items = [
      review('waiting', state({ reviewed: true, myActivityAt: '2026-11-05T10:00:00Z' })),
      review('mine', state({ unresolved: 2, peerActivityAt: '2026-11-05T10:00:00Z' }), { kind: 'comments' }),
      review('first', state()),
      review('own', null, { kind: 'own' }),
      review('sent', state({ drafts: 2 })),
    ];
    expect(reviewsNeedingYou(items).map((x) => [x.item.slug, x.reason])).toEqual([['first', 'First review'], ['sent', 'Review to send'], ['mine', 'Comments on your MR']]);
  });
  it('flags a review whose latest run failed for good, not one that retries or later passed', () => {
    const jobs = [job('a', 'reviewed', false, '2'), job('a', 'failed', false, '1'), job('b', 'failed', true), job('c', 'failed'), job('d', 'running')];
    expect(failuresNeedingYou(jobs).map((j) => j.slug)).toEqual(['c']);
    expect(runningNow(jobs).map((j) => j.slug)).toEqual(['d']);
  });
  it('drops a failure once the bot no longer tracks its MR, keeps a project job, drops none before the status is known', () => {
    const jobs = [{ ...job('w/c', 'failed'), iid: 1, what: 'review' }, { ...job('w/e', 'failed'), iid: 2, what: 'review' }, { ...job('w', 'failed'), iid: null, what: 'understand' }] as Job[];
    expect(failuresNeedingYou(jobs, new Set(['w/e'])).map((j) => j.slug)).toEqual(['w/e', 'w']);
    expect(failuresNeedingYou(jobs, null)).toHaveLength(3);
  });
  it('leaves out the proposals of a review being sent, and one being added to the review', () => {
    const p = (slug: string, findingId: string) => ({ slug, findingId } as Proposal);
    const proposals = [p('w/1', 'a'), p('w/1', 'b'), p('w/2', 'c'), p('w/3', 'd')];
    expect(proposalsNeedingYou(proposals, new Set(['w/1']), { 'w/2:c': {} }).map((x) => x.findingId)).toEqual(['d']);
    expect(proposalsNeedingYou(proposals, new Set(), {})).toHaveLength(4);
  });
  it('leaves a first review the bot is running to Running now, and keeps a returned one it re-runs', () => {
    const items = [review('first', state()), review('back', state({ reviewed: true, myActivityAt: '2026-11-05T10:00:00Z', lastPushAt: '2026-11-06T10:00:00Z' }))];
    expect(reviewsNeedingYou(items, () => true).map((x) => x.item.slug)).toEqual(['back']);
  });
});
