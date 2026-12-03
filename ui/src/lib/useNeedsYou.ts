import { useMemo } from 'react';
import type { ReviewItem } from './api';
import { useApprovals } from './approvalsApi';
import { useContexts, waitsForApproval } from './contextApi';
import { botBySlug } from './botState';
import { failuresNeedingYou, proposalsNeedingYou, reviewsNeedingYou } from './feed';
import { useAdding } from './pendingPosts';
import { useSendingSlugs } from './sending';
import { useReviews } from './useReviews';
import { useJobs } from './useJobs';

// What waits on a person, the one definition Home's headline and the Home tab both count: the reviews
// whose turn is theirs, the jobs that failed for good, the context drafts, and the proposed comments
// (one line, however many), less those of a review being sent.
// `reviewing`: the MRs the bot is reviewing now; a first review among them is not listed yet.
export function useNeedsYou(items: ReviewItem[], reviewing: (i: ReviewItem) => boolean) {
  const { jobs, known: jobsKnown } = useJobs();
  // The MRs the bot still tracks, in every project whatever the filter shows: a failure on any other needs nobody.
  const mrs = useReviews().data?.status?.mrs;
  const open = useMemo(() => (mrs ? new Set(botBySlug(mrs).keys()) : null), [mrs]);
  const approvals = useApprovals();
  const sending = useSendingSlugs();
  const adding = useAdding();
  const proposals = useMemo(() => proposalsNeedingYou(approvals.data?.proposals ?? [], sending, adding).length, [approvals.data, sending, adding]);
  const contexts = useContexts();
  const drafts = contexts.contexts.filter(waitsForApproval);
  // Whether every source has answered (or failed): until then the count is not said, rather than said low.
  const known = jobsKnown && approvals.known && contexts.known;
  const reviews = reviewsNeedingYou(items, reviewing);
  // A review whose first run failed is already listed (and says it failed): one line, counted once.
  const listed = new Set(reviews.map((r) => r.item.slug));
  const failures = jobs ? failuresNeedingYou(jobs, open).filter((j) => !listed.has(j.slug)) : [];
  const count = reviews.length + failures.length + drafts.length + (proposals > 0 ? 1 : 0);
  return { jobs, proposals, drafts, reviews, failures, count, known };
}
