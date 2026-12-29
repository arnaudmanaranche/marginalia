// The notes at the top of Home (GLOSSARY: Briefing, ADR 0012), the few worth acting on. Pure: the
// clock comes in as `now`; nothing is said that the data does not show.
import type { Job } from './api';
import { ACTIVITY_ROUTE, QUEUE_ROUTE, contextRoute } from './hashRoute';
import { median } from './queue';

export interface Note { id: string; tone: 'fail' | 'warn' | 'run'; text: string; route: string | null; action: string }

export interface BriefingInput {
  now: number;
  jobs: Job[];
  budget: { spentUsd: number; limitUsd: number | null; over: boolean } | null;
  waiting: number;
  contexts: { project: string; approvedAt: string | null; draftLearnedAt: string | null }[];
  projects: string[];
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// Past this many waiting tasks the line is falling behind (the queue's own threshold).
const BACKLOG = 5;
const NOTES = 4;

const t = (iso: string | null | undefined) => (iso ? Date.parse(iso) : NaN);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const money = (usd: number) => `$${usd.toFixed(2)}`;

// What the days before today cost, from the jobs: a usual day is their median.
function usualDay(jobs: Job[], now: number): number | null {
  const today = new Date(now).toDateString();
  const byDay = new Map<string, number>();
  for (const j of jobs) {
    const day = new Date(t(j.startedAt)).toDateString();
    if (day !== today && now - t(j.startedAt) < 14 * DAY && j.cost) byDay.set(day, (byDay.get(day) ?? 0) + j.cost.usd);
  }
  return byDay.size >= 3 ? median([...byDay.values()]) : null;
}

// The notes worth acting on, most pressing first; none on a day with nothing to say.
export function notesOf(input: BriefingInput): Note[] {
  const { now, jobs, budget, waiting, contexts, projects } = input;
  const notes: Note[] = [];
  if (budget?.over) {
    notes.push({ id: 'budget', tone: 'fail', text: "Today's budget is spent. Automatic reviews resume at midnight.", route: QUEUE_ROUTE, action: 'Open Queue' });
  } else if (budget) {
    const usual = usualDay(jobs, now);
    const left = budget.limitUsd === null ? null : budget.limitUsd - budget.spentUsd;
    if (left !== null && budget.limitUsd && left / budget.limitUsd <= 0.2) {
      notes.push({ id: 'budget', tone: 'warn', text: `${money(left)} left of today's budget.`, route: ACTIVITY_ROUTE, action: 'Open Activity' });
    } else if (usual && budget.spentUsd >= 2 && budget.spentUsd >= 1.5 * usual) {
      notes.push({ id: 'spend', tone: 'warn', text: `Today has cost ${money(budget.spentUsd)}; a usual day costs ${money(usual)}.`, route: ACTIVITY_ROUTE, action: 'Open Activity' });
    }
  }
  // The same failure more than once among the latest runs, the last one within a day: a pattern, not bad luck.
  const recent = jobs.filter((j) => j.outcome !== 'running').slice(0, 20);
  const kinds = new Map<string, Job[]>();
  for (const j of recent) if (j.outcome === 'failed' && j.failure) kinds.set(j.failure.kind, [...(kinds.get(j.failure.kind) ?? []), j]);
  const repeat = [...kinds.values()].filter((js) => js.length >= 2 && now - t(js[0].endedAt ?? js[0].startedAt) < DAY).sort((a, b) => b.length - a.length)[0];
  if (repeat) notes.push({ id: 'repeat', tone: 'fail', text: `The same failure hit ${repeat.length} of the last ${recent.length} jobs: ${repeat[0].failure!.title}.`, route: ACTIVITY_ROUTE, action: 'Open Activity' });
  if (waiting > BACKLOG) notes.push({ id: 'backlog', tone: 'warn', text: `${waiting} tasks are waiting.`, route: QUEUE_ROUTE, action: 'Open Queue' });
  // A project with neither an approved context nor a draft: its reviews know nothing of its critical paths.
  for (const p of projects) {
    const c = contexts.find((x) => x.project === p);
    if (c && !c.approvedAt && !c.draftLearnedAt) notes.push({ id: `context:${p}`, tone: 'run', text: `${p} has no approved context yet.`, route: contextRoute(p), action: 'Learn this project' });
  }
  return notes.slice(0, NOTES);
}
