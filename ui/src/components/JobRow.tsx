import { AnimatePresence, m } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { Job } from '../lib/api';
import { WHAT, stateOf, targetOf, type JobTone } from '../lib/jobs';
import { unfold } from '../lib/motion';
import { cn } from '../lib/utils';
import { Elapsed } from './ds/Elapsed';
import { StatusMark, markOf } from './ds/StatusMark';
import { JobTrace } from './JobTrace';

const TEXT: Record<JobTone, string> = { running: 'text-run', done: 'text-fg-muted', failed: 'text-fail', skipped: 'text-fg-muted' };

// One job as a line: its state, what it ran on and what it cost. It opens in place into its
// waterfall; a running or failed one says where it is or why on the line itself.
export function JobRow({ job, showProject, open, fresh = false, repeats = 1, targets = 1, targetWord = 'MRs', onToggle, onOpen }: { job: Job; showProject: boolean; open: boolean; fresh?: boolean; repeats?: number; targets?: number; targetWord?: string; onToggle: () => void; onOpen: (route: string) => void }) {
  const state = stateOf(job);
  return (
    <li className={fresh ? 'animate-[job-in_0.6s_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none' : undefined}>
      <button type="button" onClick={onToggle} aria-expanded={open} title={new Date(job.startedAt).toLocaleString()} className={cn('touch-target grid w-full grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2.5 text-left transition-colors duration-150', open ? 'bg-sunken/60' : 'hover:bg-sunken/40')}>
        <StatusMark state={markOf(state.tone)} label={state.label} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium" title={targetOf(job)}>{targetOf(job)}</span>
          <span className="flex min-w-0 gap-x-3 text-xs text-fg-muted">
            {state.tone !== 'done' && <span className={cn('truncate', TEXT[state.tone])}>{state.label}</span>}
            {job.what !== 'review' && <span className="shrink-0">{WHAT[job.what]}</span>}
            {job.iid !== null && <span className="shrink-0">!{job.iid}</span>}
            {showProject && <span className="min-w-0 truncate" title={job.project}>{job.project}</span>}
            {repeats > 1 && <span className="shrink-0 tabular-nums" title={job.outcome === 'failed' ? `Failed ${repeats} times in a row for this reason; the latest is shown` : `Skipped ${repeats} times in a row; the latest is shown`}>×{repeats}{targets > 1 ? ` on ${targets} ${targetWord}` : ''}</span>}
          </span>
        </span>
        <span className="flex items-center justify-end gap-1 text-right text-xs tabular-nums text-fg-muted">
          {job.outcome === 'running' ? <Elapsed from={job.startedAt} /> : job.cost ? `$${job.cost.usd.toFixed(2)}` : null}
          <ChevronRight className={cn('size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-90')} aria-hidden />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && <m.div {...unfold} className="overflow-hidden border-t border-line"><JobTrace job={job} onOpen={onOpen} /></m.div>}
      </AnimatePresence>
    </li>
  );
}
