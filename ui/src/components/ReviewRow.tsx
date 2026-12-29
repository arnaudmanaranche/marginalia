import * as m from 'motion/react-m';
import type { ReviewItem } from '../lib/api';
import { groupOf, standingOf } from '../lib/dashboard';
import { timeAgo } from '../lib/utils';
import { Badge } from './ui/Badge';
import { RiskBadge } from './RiskBadge';
import { RowRecap } from './RowRecap';
import { VerdictBadge } from './VerdictBadge';
import { LivePill } from './ds/LivePill';
import { SeverityDot } from './ds/Severity';
import { ChevronRight } from 'lucide-react';
import { EASE_OUT } from '../lib/motion';
import { hrefOf } from '../lib/hashRoute';
import { useSending } from '../lib/sending';

// Where I stand on the MR, from GitLab (see standingOf), when it says more than the group the row
// sits in: "Review requested" is what "Needs your first review" means, "You commented" what
// "Waiting on others" means.
const SAID_BY_GROUP = new Set(['Review requested', 'You commented']);
function Standing({ item }: { item: ReviewItem }) {
  const standing = item.myState ? standingOf(item.kind, item.myState) : null;
  return standing && !SAID_BY_GROUP.has(standing.label) ? <span className="shrink-0 text-xs text-fg-muted">{standing.label}</span> : null;
}

// One review per line: the title opens it; findings and age say how urgent it is.
// An MR the bot is reviewing, or just picked up and has no report for yet, opens on what the bot is
// doing. A row that `arrived` while the page was open slides in and is marked New.
// `reason`: why it is in the feed's Needs-you list ("Returned to you"), said beside the title.
// While my review of it is being sent, the row says so in place of the reason and what waits to be sent.
export function ReviewRow({ item, unread, reviewing = false, held = false, arrived = false, showProject = false, reason }: { item: ReviewItem; unread: boolean; reviewing?: boolean; held?: boolean; arrived?: boolean; showProject?: boolean; reason?: string }) {
  const sending = useSending(item.slug);
  const title = (
    <>
      {item.iid && <span className="mr-2 font-mono text-[11px] tabular-nums text-fg-muted">!{item.iid}</span>}
      {item.title}
      {unread && <span className="sr-only"> (unread)</span>}
    </>
  );
  return (
    <m.li
      layout="position"
      // The title is the keyboard way in; a click anywhere else on the row opens it too.
      onClick={(e) => { if (!(e.target as Element).closest('a,button')) location.hash = hrefOf(item.slug); }}
      initial={arrived ? { opacity: 0, y: -12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 bg-surface px-4 py-2.5 text-sm transition-colors duration-150 hover:bg-sunken/40 motion-reduce:transition-none"
    >
      <span className={unread ? 'size-2 shrink-0 rounded-full bg-run' : 'size-2 shrink-0'} aria-hidden />
      <a href={hrefOf(item.slug)} data-vt-title={item.slug} title={`Reviewed ${timeAgo(item.reviewedAt)}`} className="min-w-0 flex-1 basis-64 truncate font-medium hover:underline">{title}</a>
      {reason && !sending && <span className="shrink-0 text-xs text-fg-muted">{reason}</span>}
      {sending && <LivePill tone="run" label="Sending" title="Your review is on its way to GitLab" />}
      {/* An MR that came back to me says what changed since I last looked, in one line. */}
      {groupOf(item) === 'returned' && <RowRecap item={item} />}
      {arrived && <Badge tone="info">New</Badge>}
      {reviewing && <LivePill tone="run" label="Reviewing" title="Open it to follow the job" />}
      {/* Past the budget a queued MR waits for midnight: "Queued" would promise a run that is not coming. */}
      {!reviewing && item.awaiting === 'queued' && (held
        ? <LivePill tone="warn" label="Waits for tomorrow" title="Today's budget is spent. Open it and use Run again to start now." />
        : <LivePill tone="idle" label="Queued" title="The bot reviews it in this check. Open it to follow." />)}
      {!reviewing && item.hold && <LivePill tone="idle" label="Not reviewed" title={item.hold} />}
      {!reviewing && item.awaiting === 'failed' && (item.failure?.transient
        ? <LivePill tone="warn" label="Retrying soon" title={`${item.failure.title}. It is tried again on its own in a few minutes.`} />
        : <LivePill tone="fail" label="Review failed" title={`${item.failure?.title ?? 'The first review failed'}: open it to see why. It is retried at the next check.`} />)}
      {showProject && <span className="shrink-0 text-xs text-fg-muted" title="Project">{item.project}</span>}
      {(item.critical > 0 || item.important > 0) && (
        <span className="flex gap-3 text-xs tabular-nums text-fg-muted">
          {item.critical > 0 && <span className="inline-flex items-center gap-1.5" title={`${item.critical} critical`}><SeverityDot level="critical" />{item.critical}<span className="sr-only"> critical</span></span>}
          {item.important > 0 && <span className="inline-flex items-center gap-1.5" title={`${item.important} important`}><SeverityDot level="important" />{item.important}<span className="sr-only"> important</span></span>}
        </span>
      )}
      {!sending && <Standing item={item} />}
      {/* Only the exceptions get a badge: high risk, and a review that asks for changes. */}
      {item.risk === 'high' && <RiskBadge level={item.risk} />}
      {/* My own MR gets no verdict from me: I answer it, I do not review it. */}
      {item.kind !== 'comments' && item.verdict !== 'OTHER' && <VerdictBadge verdict={item.verdict} />}
      <ChevronRight className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
    </m.li>
  );
}
