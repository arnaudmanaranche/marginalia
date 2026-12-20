import { describe, expect, it } from 'vitest';
import { axisEnd, headline, precise, slicesOf, spansAt } from './agentStory';
import type { Span } from './trace';

const span = (start: number, end: number, state: Span['state'] = 'done'): Span => ({ id: `${start}`, label: '', state, start, end });

describe('where an agent\'s time went', () => {
  it('counts the gaps as thinking, calls as tools and failed calls apart', () => {
    expect(slicesOf([span(1000, 2000), span(3000, 4000, 'failed')], 6000)).toEqual([
      { kind: 'thinking', ms: 4000 }, { kind: 'tools', ms: 1000 }, { kind: 'failed', ms: 1000 },
    ]);
  });
  it('counts overlapping calls once', () => {
    expect(slicesOf([span(0, 2000), span(1000, 3000)], 3000)).toEqual([{ kind: 'tools', ms: 3000 }]);
  });
  it('is empty before anything happened', () => {
    expect(slicesOf([], 0)).toEqual([]);
  });
});

describe('the headline', () => {
  it('names the biggest share when it is large', () => {
    expect(headline('running', 10_000, [{ kind: 'thinking', ms: 8000 }, { kind: 'tools', ms: 2000 }])).toEqual({ lead: 'Running for 10s', rest: 'most of it the model thinking' });
    expect(headline('done', 10_000, [{ kind: 'tools', ms: 5000 }, { kind: 'thinking', ms: 5000 }]).rest).toBe('about half of it tools working');
  });
  it('says nothing about a spread-out run', () => {
    expect(headline('failed', 9000, [{ kind: 'thinking', ms: 3000 }, { kind: 'tools', ms: 3000 }, { kind: 'failed', ms: 3000 }])).toEqual({ lead: 'Failed after 9s', rest: '' });
  });
});

describe('the axis end', () => {
  it('steps out by doubling from three seconds', () => {
    expect([0, 2900, 3000, 3100, 6000, 7000, 13_000].map(axisEnd)).toEqual([3000, 3000, 3000, 6000, 6000, 12_000, 24_000]);
  });
});

describe('a precise time', () => {
  it('keeps milliseconds and tenths of a second small', () => {
    expect([410, 2700, 106_000].map(precise)).toEqual(['410ms', '2.7s', '1m 46s']);
  });
});

describe('a replay', () => {
  it('shows the calls as they stood at a moment of the run', () => {
    const all = [span(0, 1000), span(2000, 5000), span(6000, 7000, 'failed')];
    expect(spansAt(all, 3000)).toEqual([span(0, 1000), { ...span(2000, 3000), state: 'running' }]);
    expect(spansAt(all, 7000)).toEqual(all);
  });
});
