import { useEffect, useRef, useState } from 'react';
import { Check, Pencil, Send, X } from 'lucide-react';
import type { Proposal } from '../lib/approvalsApi';
import { findingRoute } from '../lib/hashRoute';
import { addToReview } from '../lib/pendingPosts';
import { ConfirmPost } from './ConfirmPost';
import { CopyButton } from './CopyButton';
import { NoteMarkdown } from './NoteMarkdown';
import { SeverityBadge } from './ds/Severity';
import { Button } from './ui/Button';

// Keys are ignored while the person types or a dialog is open.
const typing = (e: KeyboardEvent) => e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)));

// One proposed comment, read in full: the MR, how much it matters, the point and why, and the comment
// as it would be sent. Add it (after the same preview as everywhere), edit it first, or dismiss it,
// with a click or a key: a adds, e edits, d dismisses, j and k move. Nothing is sent without that.
export function ProposalPane({ proposal: p, canPost, busy, onDismiss, onMove, onOpen, reload }: {
  proposal: Proposal; canPost: boolean; busy: boolean; onDismiss: () => void; onMove: (by: 1 | -1) => void; onOpen: (slug: string) => void; reload: () => void;
}) {
  const [text, setText] = useState(p.comment);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const target = p.path ? { path: p.path, ...(p.line ? { line: p.line } : {}) } : null;
  const edited = text.trim() !== p.comment.trim();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || confirming || document.querySelector('[role="dialog"]')) return;
      if (e.key === 'j') onMove(1);
      else if (e.key === 'k') onMove(-1);
      else if (e.key === 'e') { e.preventDefault(); setEditing(true); }
      else if (e.key === 'd' && !busy) onDismiss();
      else if (e.key === 'a' && canPost && !busy && text.trim()) setConfirming(true);
      else return;
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [confirming, busy, canPost, text, onMove, onDismiss]);
  return (
    <article aria-label={p.title} className="rounded-xl border border-line bg-surface">
      <header className="px-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge level={p.severity} />
          <h2 className="min-w-0 text-base font-medium">{p.title}</h2>
        </div>
        {(p.path || p.criticalPaths.length > 0) && (
          <button type="button" onClick={() => onOpen(findingRoute(p.slug, p.findingId))} aria-label={['Open in the review', p.path && `${p.path}${p.line ? `:${p.line}` : ''}`, p.criticalPaths.length > 0 && `Touches ${p.criticalPaths.join(', ')}`].filter(Boolean).join('. ')} data-tip={['Open in the review', p.criticalPaths.length > 0 && `Touches ${p.criticalPaths.join(', ')}`].filter(Boolean).join('\n')} className="mt-1 inline-flex min-h-6 items-center text-left font-mono text-xs text-fg-muted underline decoration-line-strong underline-offset-2 [overflow-wrap:anywhere] hover:text-zinc-900 hover:decoration-current dark:hover:text-zinc-100">
            {p.path ? `${p.path}${p.line ? `:${p.line}` : ''}` : 'Open in the review'}
          </button>
        )}
      </header>
      <div className="space-y-4 px-5 py-4">
        {p.body && p.body !== p.title && <NoteMarkdown className="text-sm text-fg-muted">{p.body}</NoteMarkdown>}
        <div>
          {edited && <p className="mb-1.5 text-xs text-fg-muted">Edited</p>}
          {editing ? (
            <textarea
              autoFocus value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} aria-label="Edit the comment"
              rows={Math.min(14, Math.max(4, text.split('\n').length + 1))}
              className="w-full resize-y rounded-lg border border-line-strong bg-canvas p-3 text-sm leading-relaxed outline-none focus-visible:border-run focus-visible:ring-2 focus-visible:ring-run/40"
            />
          ) : (
            <p className="whitespace-pre-wrap rounded-lg bg-canvas p-3 text-sm leading-relaxed [overflow-wrap:anywhere]">{text}</p>
          )}
        </div>
      </div>
      <footer className="flex flex-wrap items-center gap-2 px-5 pb-4">
        {canPost ? (
          <Button ref={opener} size="sm" variant="primary" disabled={busy || !text.trim()} onClick={() => setConfirming(true)} title="Preview and add (A). J and K move between comments.">
            <Send className="size-3.5" />Add to review
          </Button>
        ) : <CopyButton label="Copy" getText={() => text} />}
        <Button size="sm" variant="ghost" disabled={busy} title="Edit (E)" onClick={() => setEditing((x) => !x)}>
          {editing ? <Check className="size-3.5" /> : <Pencil className="size-3.5" />}{editing ? 'Done' : 'Edit'}
        </Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={onDismiss} title="Dismiss (D). Nothing is sent.">
          <X className="size-3.5" />Dismiss
        </Button>
      </footer>
      {confirming && (
        <ConfirmPost
          iid={p.iid} text={text} target={target} fallbackRef={opener}
          onCancel={() => setConfirming(false)}
          onConfirm={() => { setConfirming(false); addToReview({ slug: p.slug, iid: p.iid, commentId: p.findingId, body: text, target: target ?? undefined, reload }); }}
        />
      )}
    </article>
  );
}
