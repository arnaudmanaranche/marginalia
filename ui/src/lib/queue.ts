// The bot's queue (GLOSSARY: Queue, Task), as GET /api/queue gives it (QueueView in the contract),
// and what the studio reads from it. Pure: the clock comes in as `now`.
import type { Budget } from './budget';

type TaskStatus = 'queued' | 'running' | 'done' | 'failed';

export interface TaskJob {
  slug: string; id: string; outcome: 'running' | 'reviewed' | 'skipped' | 'failed';
  title: string | null; startedAt: string; endedAt: string | null; costUsd: number | null;
}

export interface QueueTask {
  id: string; kind: string; project: string | null; label: string; priority: 'high' | 'normal'; status: TaskStatus;
  enqueuedAt: string; startedAt: string | null; endedAt: string | null; attempt: number; maxAttempts: number;
  error: string | null; position: number | null; detail: string | null; jobs: TaskJob[];
}

interface QueueWorker { id: string; name: string; detail: string | null; taskId: string | null }

export interface QueueView {
  now: string; workers: QueueWorker[]; tasks: QueueTask[]; totals: { done: number; failed: number };
  // Today's budget; null when the bot could not read it.
  budget: Budget | null;
}

// The bot's label in the studio's words: the studio says "check" where the bot says "poll", and
// names the project the bot leaves in its own field.
export const labelOf = (task: QueueTask) => task.label.replace(/^Poll\b/, 'Check').replace(/^Learn the project$/, (all) => (task.project ? `Learn ${task.project}` : all));

const ms = (iso: string) => Date.parse(iso);

// How long a task waited before it started, or has waited so far.
export const waitedMs = (t: QueueTask, now: number) => (t.startedAt ? ms(t.startedAt) : t.endedAt ? ms(t.endedAt) : now) - ms(t.enqueuedAt);
// How long it ran, or has run so far; null before it starts.
export const ranMs = (t: QueueTask, now: number) => (t.startedAt ? (t.endedAt ? ms(t.endedAt) : now) - ms(t.startedAt) : null);

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// A poll that found nothing to do: done at the first try and started no job. Most of the line is
// made of these; they are counted and folded, not listed one by one.
export const isQuiet = (t: QueueTask) => t.kind === 'poll' && t.status === 'done' && t.jobs.length === 0 && t.attempt === 1;

// The tasks in the order a person reads the line: waiting by place, running, then ended newest first.
export function lineOf(tasks: QueueTask[]) {
  return {
    waiting: tasks.filter((t) => t.status === 'queued').sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
    running: tasks.filter((t) => t.status === 'running'),
    ended: tasks.filter((t) => t.status === 'done' || t.status === 'failed').sort((a, b) => (b.endedAt ?? '').localeCompare(a.endedAt ?? '')),
  };
}
