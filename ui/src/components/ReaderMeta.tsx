import { useContext, useState } from 'react';
import type { ReviewItem } from '../lib/api';
import { timeAgo } from '../lib/utils';
import { LinkContext } from '../lib/links';
import { ticketUrl } from '../lib/tickets';
import { criticalPathRoute, hrefOf } from '../lib/hashRoute';
import { Chip } from './ds/Chip';
import { Tip } from './ds/Tip';

// How many critical paths are named before the rest are counted.
const SHOWN = 2;

// The MR's ticket, opening its page on the tracker when one is set.
function TicketChip({ ticket }: { ticket: { key: string; priority: string | null } }) {
  const url = ticketUrl(useContext(LinkContext).tickets ?? null, ticket.key);
  const chip = <Chip mono title={`${ticket.priority ? `Ticket, priority ${ticket.priority}` : 'Ticket'}${url ? ', open it' : ''}`} className={url ? 'hover:ring-1 hover:ring-fg-subtle' : undefined}>{ticket.key}</Chip>;
  return url ? <a href={url} target="_blank" rel="noreferrer">{chip}</a> : chip;
}

// One line under the title: which MR, whose, and the critical paths it touches. The branch and
// the time of the review are in the MR number's tooltip.
export function ReaderMeta({ item, criticalPaths }: { item: ReviewItem; criticalPaths: string[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? criticalPaths : criticalPaths.slice(0, SHOWN);
  const rest = criticalPaths.slice(shown.length);
  const about = [item.branch && `Branch ${item.branch}`, `Reviewed ${timeAgo(item.reviewedAt)} (${new Date(item.reviewedAt).toLocaleString()})`].filter(Boolean).join('\n');
  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
      {/* A branch reviewed before it has an MR has no number: its branch holds the tip. */}
      <Tip text={about} className="min-w-0 font-mono tabular-nums [overflow-wrap:anywhere]">{item.iid != null ? `!${item.iid}` : item.branch ?? 'Reviewed'}</Tip>
      {item.author && <span>@{item.author}</span>}
      {item.jira && <TicketChip ticket={item.jira} />}
      {/* Each opens the project context on that path: what it is, where it lives, what breaks. */}
      {shown.map((p) => (
        <a key={p} href={hrefOf(criticalPathRoute(item.project, p))} title="Critical path touched: see it in the project context" className="rounded-md hover:[&>span]:ring-1 hover:[&>span]:ring-fg-subtle"><Chip>{p}</Chip></a>
      ))}
      {rest.length > 0 && (
        <button type="button" onClick={() => setAll(true)} title={rest.join('\n')} aria-label={`Show ${rest.length} more critical paths`} className="touch-target hover:underline">+{rest.length}</button>
      )}
    </p>
  );
}
