import type { ReviewItem } from '../lib/api';
import { withTitles } from '../lib/jobs';
import { useJobs } from '../lib/useJobs';
import { useQueue } from '../lib/useQueue';
import { JobList } from './JobList';
import { QueuePanel } from './QueuePanel';

const page = 'mx-auto max-w-7xl px-4 py-8 sm:px-6';

const Title = ({ title }: { title: string }) => <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>;

// What the list will look like while it loads.
const Loading = () => (
  <div aria-busy="true" className="animate-pulse divide-y divide-line rounded-xl border border-line bg-surface motion-reduce:animate-none">
    {[0, 1, 2, 3].map((i) => <div key={i} className="px-4 py-3.5"><div className="h-4 w-1/2 rounded bg-sunken" /><div className="mt-2 h-3 w-24 rounded bg-sunken" /></div>)}
  </div>
);

// Every job by day, each opening into its waterfall (ADR 0012: off Home, on its own page).
export function ActivityView({ items, onOpen }: { items: ReviewItem[]; onOpen: (route: string | null) => void }) {
  const { jobs, error, retry } = useJobs();
  const titles = new Map(items.map((i) => [i.slug, i.title]));
  const several = new Set(items.map((i) => i.project)).size > 1;
  return (
    <div className={page}>
      <Title title="Activity" />
      {jobs ? (jobs.length === 0 ? <p className="text-sm text-fg-muted">No jobs yet. Reviews and project learning appear here.</p> : <JobList jobs={withTitles(jobs, titles)} showProject={several} onOpen={onOpen} />)
        : error ? <p className="text-sm text-fg-muted">Could not load jobs ({error}). <button type="button" className="underline" onClick={retry}>Try again</button></p>
        : <Loading />}
    </div>
  );
}

// The bot's queue on its own page (ADR 0012).
export function QueueScreen({ nextPollAt, onOpen }: { nextPollAt: string | null; onOpen: (route: string | null) => void }) {
  const queue = useQueue();
  return (
    <div className={page}>
      <Title title="Queue" />
      {queue.queue ? <QueuePanel queue={queue.queue} nextPollAt={nextPollAt} onOpen={onOpen} />
        : queue.error ? <p className="text-sm text-fg-muted">Could not load the queue ({queue.error}). <button type="button" className="underline" onClick={queue.retry}>Try again</button></p>
        : <Loading />}
    </div>
  );
}
