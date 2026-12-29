import { useState, useSyncExternalStore } from 'react';
import type { Job } from '../lib/api';
import { FILTERS, byDay, matches, type JobFilter } from '../lib/trace';
import { activityFilterOf, activityRoute, hrefOf } from '../lib/hashRoute';
import { Segmented } from './ds/Segmented';
import { useFreshJobs } from '../lib/jobArrivals';
import { collapseRepeats } from '../lib/jobs';
import { JobRow } from './JobRow';
import { Button } from './ui/Button';

const SHOWN = 10;

const onHash = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const filterNow = (): JobFilter => FILTERS.find((f) => f.id === activityFilterOf(location.hash))?.id ?? 'all';

// The jobs as a list: one filter row above (kept in the address), the jobs under the day they
// started, one opened at a time into its waterfall.
export function JobList({ jobs, showProject, onOpen }: { jobs: Job[]; showProject: boolean; onOpen: (route: string) => void }) {
  const filter = useSyncExternalStore(onHash, filterNow);
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(SHOWN);
  const isFresh = useFreshJobs(jobs);
  // A filter with nothing under it is not offered, unless it is the one on screen.
  const options = FILTERS.filter((f) => f.id === 'all' || f.id === filter || jobs.some((j) => matches(j, f.id)));
  const pick = (id: JobFilter) => {
    setLimit(SHOWN);
    location.replace(hrefOf(activityRoute(id)));
  };
  // Repeats fold over every job, then the filter picks lines: a filter never joins runs that were apart.
  const days = byDay(jobs).map(({ day, jobs: those }) => ({ day, rows: collapseRepeats(those).filter((r) => matches(r.job, filter)) })).filter((d) => d.rows.length);
  const total = days.reduce((n, d) => n + d.rows.length, 0);
  let room = limit;
  const shown = days.map(({ day, rows }) => {
    const take = rows.slice(0, room);
    room -= take.length;
    return { day, rows: take };
  }).filter((d) => d.rows.length);
  return (
    <div>
      <Segmented label="Show jobs" options={options} value={filter} onChange={pick} />
      {total === 0 ? (
        <p className="mt-6 text-sm text-fg-muted">No jobs match this filter.</p>
      ) : shown.map(({ day, rows }) => (
        <section key={day} aria-label={day} className="mt-6">
          <h2 className="mb-1.5 text-xs font-medium text-fg-muted">{day}</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {rows.map(({ job, repeats, targets, allMrs }) => {
              const id = `${job.slug}:${job.id}`;
              return <JobRow key={id} job={job} repeats={repeats} targets={targets} targetWord={allMrs ? 'MRs' : 'places'} showProject={showProject} fresh={isFresh(job)} open={open === id} onToggle={() => setOpen((o) => (o === id ? null : id))} onOpen={onOpen} />;
            })}
          </ul>
        </section>
      ))}
      {total > limit && <Button className="mt-4" size="sm" onClick={() => setLimit(limit + SHOWN * 2)}>Show more</Button>}
    </div>
  );
}
