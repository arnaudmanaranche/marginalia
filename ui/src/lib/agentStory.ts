import type { CSSProperties } from 'react';
import type { RunStage } from './api';
import { duration } from './runs';
import type { Span } from './trace';

// An agent's time told as a story, the way a run waterfall does: where the time went (the model
// thinking between calls, tools working, calls that failed), one sentence saying it, and an axis
// that steps out while the run goes so bars glide instead of jumping. Pure: the clock is in the spans.

export type Kind = 'thinking' | 'tools' | 'failed';
export interface Slice { kind: Kind; ms: number }

// Walk the calls in order: the gap before a call is thinking, the call is tools (or failed), and
// calls that overlap are counted once. What is left up to `elapsed` is thinking too.
export function slicesOf(spans: Span[], elapsed: number): Slice[] {
  const ms: Record<Kind, number> = { thinking: 0, tools: 0, failed: 0 };
  let cursor = 0;
  for (const s of [...spans].sort((a, b) => a.start - b.start)) {
    ms.thinking += Math.max(0, s.start - cursor);
    ms[s.state === 'failed' ? 'failed' : 'tools'] += Math.max(0, s.end - Math.max(s.start, cursor));
    cursor = Math.max(cursor, s.end);
  }
  ms.thinking += Math.max(0, elapsed - cursor);
  return (['thinking', 'tools', 'failed'] as const).filter((k) => ms[k] > 0).map((kind) => ({ kind, ms: ms[kind] }));
}

const WHERE: Record<Kind, string> = { thinking: 'the model thinking', tools: 'tools working', failed: 'calls that failed' };

// "Running for 1m 46s, most of it the model thinking." as a lead and the muted rest.
export function headline(state: RunStage['state'], elapsed: number, slices: Slice[]): { lead: string; rest: string } {
  const took = duration(elapsed);
  const lead = state === 'running' ? `Running for ${took}` : state === 'failed' ? `Failed after ${took}` : state === 'done' ? `Finished in ${took}` : state === 'skipped' ? 'Skipped' : 'Waiting to start';
  const top = [...slices].sort((a, b) => b.ms - a.ms)[0];
  const share = top && elapsed > 0 ? top.ms / elapsed : 0;
  if (!top || share < 0.4) return { lead, rest: '' };
  return { lead, rest: `${share >= 0.7 ? 'most of it' : 'about half of it'} ${WHERE[top.kind]}` };
}

const STEP = 3000;

// The axis end while a run goes: 3s, then 6s, 12s… so a growing bar only rescales now and then.
export function axisEnd(elapsed: number): number {
  return STEP * 2 ** Math.max(0, Math.ceil(Math.log2(Math.max(1, elapsed) / STEP)));
}

// A time to the precision a run waterfall needs: 410ms, 2.7s, 1m 46s.
export function precise(ms: number): string {
  if (ms <= 0) return '0s';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return ms < 60_000 ? `${(ms / 1000).toFixed(1)}s` : duration(ms);
}

// The calls as they stood `t` ms into the run: the ones not yet started are gone, the one under way
// ends at `t` and runs on, the rest keep how they went. This is what a replay shows.
export function spansAt(spans: Span[], t: number): Span[] {
  return spans.filter((s) => s.start <= t).map((s) => (s.end > t ? { ...s, end: t, state: 'running' as const } : s));
}

// How a bar moves to its next value. While the clock ticks (a live run each second, a replay every
// frame or so) it glides in a straight line across exactly one tick, so growth is continuous and a
// restarted ease never stutters; at rest it eases out, for a rescale or a resize.
export const glide = (tick: number): CSSProperties => ({
  transitionDuration: `${tick || 200}ms`,
  transitionTimingFunction: tick ? 'linear' : 'cubic-bezier(0.2, 0.9, 0.25, 1)',
});
