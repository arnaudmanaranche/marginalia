import { ExternalLink, Send } from 'lucide-react';
import type { Risk, ReviewItem } from '../lib/api';
import { RiskWhy } from './RiskWhy';
import { VerdictBadge } from './VerdictBadge';
import { Button } from './ui/Button';
import { Spinner } from './ds/Spinner';
import { RerunButton } from './RerunButton';
import { Linked } from '../lib/links';
import { ReaderMeta } from './ReaderMeta';

// Title, verdict and the actions on a review. On my own MR there is no verdict to give: the
// action is sending my replies to the reviewers.
export function ReaderHeader({ item, risk, criticalPaths = [], showSubmit, draftCount, sending, submitting, reviewing, onSubmit, locked, onRerun }: {
  item: ReviewItem | undefined;
  risk: Risk | null;
  // The project's critical paths the MR touches: said once, quietly, under the title.
  criticalPaths?: string[];
  showSubmit: boolean;
  draftCount: number;
  sending: boolean;
  // My review or replies are on their way to GitLab (the modal is closed): no second submit.
  submitting: boolean;
  // The bot is reviewing the MR: the findings behind the drafts are about to be replaced.
  reviewing: boolean;
  onSubmit: () => void;
  // Re-run is refused: a run is going (`reviewing`) or an earlier version is on screen.
  locked: boolean;
  onRerun: () => void;
}) {
  return (
    <div className="relative mb-3 flex shrink-0 flex-wrap items-start justify-between gap-3 lg:flex-nowrap">
      <div className="min-w-0 flex-1">
        {/* Never squeezed away: the title wraps (two lines at most) and the badges go under it. */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 title={item?.title} data-vt-title={item?.slug} className="line-clamp-2 min-w-0 break-words text-2xl font-semibold tracking-tight [text-wrap:balance] lg:line-clamp-1">{item?.title ? <Linked text={item.title} /> : 'Review'}</h1>
          <span className="flex shrink-0 items-center gap-2">
            {item?.kind !== 'comments' && <VerdictBadge verdict={item?.verdict ?? null} />}
            <RiskWhy key={item?.slug} risk={risk} />
          </span>
        </div>
        {item && <ReaderMeta key={item.slug} item={item} criticalPaths={criticalPaths} />}
        {item?.kind === 'own' && <p className="mt-1 text-sm text-fg-muted">Your own work. Nothing is posted.</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {showSubmit && (
          <Button variant="primary" disabled={sending || submitting || locked} title={submitting ? 'Your review is being sent' : sending ? 'Waiting for GitLab to confirm the comments being added' : reviewing ? 'Wait for the review in progress to finish' : locked ? 'Go back to the latest version to submit' : undefined} onClick={onSubmit}>
            {sending || submitting ? <Spinner className="size-3.5" /> : <Send className="size-3.5" />}{item?.kind === 'comments' ? 'Send replies' : 'Submit review'}{draftCount > 0 ? ` (${draftCount})` : ''}
          </Button>
        )}
        {item?.tracked && item.kind !== 'retro' && <RerunButton item={item} locked={locked} reviewing={reviewing} onRerun={onRerun} />}
        {item?.webUrl && (
          <a href={item.webUrl} target="_blank" rel="noreferrer" aria-label="Open in GitLab" data-tip="Open in GitLab" className="touch-target inline-flex items-center justify-center rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <ExternalLink className="size-4" />
          </a>
        )}
      </div>
    </div>
  );
}
