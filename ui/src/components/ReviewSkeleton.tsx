import { Skeleton } from 'skullet/react';
import { ChapterRail } from './ChapterRail';
import { ClampedNote } from './ClampedNote';
import { DiffSample } from './DiffLoading';
import { ReaderHeader } from './ReaderHeader';
import { ReviewOverview } from './ReviewOverview';
import { hrefOf } from '../lib/hashRoute';
import { OVERVIEW_SAMPLE, REVIEW_SAMPLE, STOPS_SAMPLE } from '../lib/reviewSample';

const noop = () => {};

// The real blocks of a review, drawn from a sample and measured by the browser: the same blocks in
// the same places, so nothing jumps when the review arrives. The tour is stood in for by its parts
// that need no data (the overview, the chapter rail, the diff): the tour itself fetches as it goes.
function TourSample() {
  return (
    <>
      <ReviewOverview overview={OVERVIEW_SAMPLE} />
      <div className="grid gap-4 lg:flex lg:min-h-0 lg:flex-1">
        <section className="rounded-xl border border-line bg-surface px-4 lg:w-[26rem] lg:shrink-0">
          <ChapterRail stops={STOPS_SAMPLE} findings={[]} index={0} direction={1} onGo={noop}>
            <ClampedNote className="mt-2 text-fg-muted">{STOPS_SAMPLE[0].summary ?? ''}</ClampedNote>
            <p className="mt-2 text-xs text-fg-muted">3 files · no findings, skim</p>
          </ChapterRail>
        </section>
        <div className="min-w-0 lg:flex-1"><DiffSample /></div>
      </div>
    </>
  );
}

// What a review looks like before its data is there. Used while the review itself loads, and as the
// reader's own chunk loads.
export function TourSkeleton() {
  return <Skeleton loading id="tour" label="Loading the review" className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"><TourSample /></Skeleton>;
}

function HeaderSample() {
  return <ReaderHeader item={REVIEW_SAMPLE} risk={null} showSubmit draftCount={0} sending={false} submitting={false} reviewing={false} onSubmit={noop} locked={false} onRerun={noop} />;
}

// The whole review page: header and tour, as `ReviewReader` lays them out.
export function ReviewSkeleton() {
  return (
    <div className="px-6 py-6">
      <div className="lg:flex lg:h-[calc(100vh-var(--chrome-h)-3rem)] lg:flex-col">
        <Skeleton loading id="review-header" label="Loading the review"><HeaderSample /></Skeleton>
        <TourSkeleton />
      </div>
    </div>
  );
}

// The address names a review that does not exist (any more): say so, and the way out.
export function ReviewMissing() {
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-xl font-semibold tracking-tight">This review is not here</h1>
      <p className="mt-2 text-fg-muted">It may have been removed, or the link is wrong.</p>
      <a href={hrefOf(null)} className="mt-4 inline-block text-blue-600 hover:underline dark:text-blue-400">Back to the review queue</a>
    </div>
  );
}
