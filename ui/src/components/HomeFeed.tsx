import { useMemo } from 'react';
import { Inbox, BookOpen } from 'lucide-react';
import type { ReviewItem } from '../lib/api';
import { notesOf } from '../lib/briefing';
import { useContexts } from '../lib/contextApi';
import { rankNeedingYou, runningNow } from '../lib/feed';
import { INBOX_ROUTE, contextRoute } from '../lib/hashRoute';
import { WHAT, routeOf, targetOf, withTitles } from '../lib/jobs';
import { useNeedsYou } from '../lib/useNeedsYou';
import { useNow } from '../lib/useNow';
import { useState } from 'react';
import { useQueue } from '../lib/useQueue';
import { StatusMark } from './ds/StatusMark';
import { FeedRow } from './FeedRow';
import { HomeBriefing } from './HomeBriefing';
import { JobRow } from './JobRow';
import { ReviewRow } from './ReviewRow';

const page = 'mx-auto max-w-7xl px-4 py-8 sm:px-6';
// How many reviews are listed before "Show more".
const SHOWN = 10;
const list = 'divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface';

// Home (ADR 0007, 0012): what needs you ranked by what matters, the jobs running now, and above
// them only the notes that stand out. Every job by day is on Activity, the queue and budget on Queue.
// `loaded`: the reviews have arrived. Before that nothing is claimed: a quiet skeleton.
// `titles`: every review's title by its id, across projects (the jobs listed are not filtered).
export function HomeFeed({ loaded, items, titles, isUnread, isReviewing, isHeld, isNew, showProject, onOpen, filter, projects = [] }: {
  loaded: boolean; items: ReviewItem[]; titles: ReadonlyMap<string, string>; isUnread: (i: ReviewItem) => boolean; isReviewing: (i: ReviewItem) => boolean; isHeld: (i: ReviewItem) => boolean; isNew: (i: ReviewItem) => boolean;
  showProject: boolean; onOpen: (route: string | null) => void; filter?: React.ReactNode; projects?: string[];
}) {
  const queue = useQueue();
  const contexts = useContexts();
  const now = useNow(true);
  const { jobs: raw, proposals, drafts, reviews, failures: rawFailures, count, known } = useNeedsYou(items, isReviewing);
  // Jobs of every project take their MR's title, whatever the project filter shows (`titles`).
  const jobs = useMemo(() => (raw ? withTitles(raw, titles) : raw), [raw, titles]);
  const failures = useMemo(() => withTitles(rawFailures, titles), [rawFailures, titles]);
  const ranked = useMemo(() => rankNeedingYou(reviews), [reviews]);
  const running = jobs ? runningNow(jobs) : [];
  const [all, setAll] = useState(false);
  // Only reviews are capped: what waits on a decision is never behind "Show more".
  const shown = all ? ranked : ranked.slice(0, SHOWN);
  // The notes read the minute, not the second: they are rebuilt when the minute turns.
  const minute = Math.floor(now / 60_000);
  const notes = useMemo(() => notesOf({ now: minute * 60_000, jobs: jobs ?? [], budget: queue.queue?.budget ?? null, waiting: queue.queue?.tasks.filter((t) => t.status === 'queued').length ?? 0, contexts: contexts.contexts, projects }), [minute, jobs, queue.queue, contexts.contexts, projects]);

  if (!loaded) {
    return (
      <div aria-busy="true" aria-label="Loading Home" className={page}>
        <div className="h-9 w-48 animate-pulse rounded-lg bg-sunken motion-reduce:animate-none" />
        <div className="mt-8 h-48 animate-pulse rounded-xl border border-line motion-reduce:animate-none" />
      </div>
    );
  }
  return (
    <div className={`${page} space-y-8`}>
      <HomeBriefing count={count} known={known} notes={notes} onOpen={onOpen} />
      {filter}
      {count > 0 && (
        <section aria-label="Needs you">
          <ul className={list}>
            {proposals > 0 && <FeedRow mark={<Inbox className="size-4 text-run" aria-hidden />} title={`${proposals} comment${proposals > 1 ? 's' : ''} to decide`} hint="Add each to your review or dismiss it" onOpen={() => onOpen(INBOX_ROUTE)} />}
            {failures.map((j) => <FeedRow key={j.slug} mark={<StatusMark state="failed" />} title={targetOf(j)} detail={`${WHAT[j.what]} failed: ${j.failure?.title ?? 'no detail'}`} onOpen={() => onOpen(routeOf(j))} />)}
            {drafts.map((c) => <FeedRow key={c.project} mark={<BookOpen className="size-4 text-run" aria-hidden />} title={`Approve the new context for ${c.project}`} hint="Reviews use the approved context" onOpen={() => onOpen(contextRoute(c.project))} />)}
            {/* Ranked across kinds, so every row says why it is there. */}
            {shown.map(({ item, reason }) => <ReviewRow key={item.slug} item={item} reason={reason} unread={isUnread(item)} reviewing={isReviewing(item)} held={isHeld(item)} arrived={isNew(item)} showProject={showProject} />)}
          </ul>
          {shown.length < ranked.length && <button type="button" onClick={() => setAll(true)} className="touch-target mt-2 text-xs font-medium underline-offset-2 hover:underline">Show {ranked.length - shown.length} more</button>}
        </section>
      )}
      {running.length > 0 && (
        <section aria-labelledby="running">
          <h2 id="running" className="mb-2 text-sm font-medium">Running now</h2>
          <ul className={list}>
            {running.map((j) => <JobRow key={`${j.slug}:${j.id}`} job={j} showProject={showProject} open={false} onToggle={() => onOpen(j.slug)} onOpen={onOpen} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
