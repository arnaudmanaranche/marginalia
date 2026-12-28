import { AnimatePresence, m } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { unfold } from '../lib/motion';
import { labelOf, ranMs, waitedMs, type QueueTask, type TaskJob } from '../lib/queue';
import type { Slot } from '../lib/queueForecast';
import { duration } from '../lib/runs';
import { cn, timeAgo } from '../lib/utils';
import { StatusMark, markOf } from './ds/StatusMark';

const clock = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '–');
const money = (usd: number) => `$${usd.toFixed(2)}`;
// An Understand job leads to the context it learned, any other to its review.
const routeOfJob = (j: TaskJob) => (j.slug.endsWith('/_context') ? `context:${j.slug.slice(0, -'/_context'.length)}` : j.slug);

// One task of the queue as a line: its state, what it is, why it failed or what it is doing, and
// when. It opens in place into its times and the jobs it started.
export function QueueTaskRow({ task, now, slot, open, onToggle, onOpen }: {
  task: QueueTask; now: number; slot?: Slot; open: boolean; onToggle: () => void; onOpen: (route: string) => void;
}) {
  const ran = ranMs(task, now);
  const left = slot ? (task.status === 'queued' ? slot.start : slot.end) - now : 0;
  const ahead = slot?.known ? `~${duration(Math.max(1000, left))}` : null;
  const note = task.status === 'running' ? task.detail : task.status === 'failed' && !open ? task.error : null;
  return (
    <li data-task={task.id}>
      <button type="button" onClick={onToggle} aria-expanded={open} className={cn('touch-target grid w-full grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2.5 text-left transition-colors duration-150', open ? 'bg-sunken/60' : 'hover:bg-sunken/40')}>
        <StatusMark state={markOf(task.status)} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{labelOf(task)}</span>
          {note && <span className={cn('block truncate text-xs', task.status === 'failed' ? 'text-fail' : 'text-fg-muted')}>{note}</span>}
        </span>
        <span className="flex items-center gap-1 text-right text-xs tabular-nums text-fg-muted">
          {task.status === 'queued' ? (ahead ? <span title={`Waiting for ${duration(waitedMs(task, now))}`}>{left < 5000 ? 'starts next' : `starts in ${ahead}`}</span> : `waiting ${duration(waitedMs(task, now))}`)
            : task.status === 'running' ? <span title={`Running for ${duration(ran ?? 0)}`}>{ahead ? `${ahead} left` : duration(ran ?? 0)}</span> : <span title={task.endedAt ? new Date(task.endedAt).toLocaleString() : undefined}>{timeAgo(task.endedAt)}</span>}
          <ChevronRight className={cn('size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-90')} aria-hidden />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.div {...unfold} className="overflow-hidden border-t border-line bg-sunken/30">
            <div className="space-y-3 px-4 py-3 text-xs">
              <dl className="flex flex-wrap gap-x-8 gap-y-2">
                {([
                  task.startedAt && ['Started', clock(task.startedAt)], ['Waited', duration(waitedMs(task, now))],
                  ran !== null && ['Took', duration(ran)], task.attempt > 1 && ['Attempt', `${task.attempt} of ${task.maxAttempts}`],
                ]).filter((f) => Array.isArray(f)).map(([k, v]) => (
                  <div key={k}><dt className="text-fg-muted">{k}</dt><dd className="tabular-nums">{v}</dd></div>
                ))}
              </dl>
              {task.error && <p className="font-mono text-[11px] break-words text-fail">{task.error}</p>}
              {task.jobs.length > 0 ? (
                <ul className="-mx-4 divide-y divide-line">
                  {task.jobs.map((j) => (
                    <li key={`${j.slug}:${j.id}`}>
                      <button type="button" onClick={() => onOpen(routeOfJob(j))} className="touch-target grid w-full grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-1.5 text-left hover:bg-sunken/40">
                        <StatusMark state={markOf(j.outcome)} size={14} />
                        <span className="truncate" title={j.slug}>{j.title ?? j.slug.slice(j.slug.indexOf('/') + 1)}</span>
                        <span className="flex items-center gap-1 tabular-nums text-fg-muted">{j.costUsd !== null && money(j.costUsd)}<ChevronRight className="size-3.5" aria-hidden /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : task.status !== 'queued' && task.status !== 'running' && <p className="text-fg-muted">No jobs ran.</p>}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  );
}
