import type { DraftNote } from '@worldia/marginalia-contract';

// Which draft on GitLab is a comment already: pure, no I/O (draft-create.ts asks GitLab and calls it).

export type Comment = { body: string; path?: string; line?: number };

export const fileNote = ({ body, path, line }: Comment) => `\`${path}${line ? `:${line}` : ''}\`\n\n${body}`;

// The draft a call left on GitLab whose answer never came back (a timeout after GitLab kept it): it
// is this comment already, and adding it again would publish it twice. `taken` holds the drafts that
// are recorded for another comment, so two comments with the same words stay two.
export function leftOverDraft(drafts: DraftNote[], comment: Comment, taken: Set<unknown>) {
  const targeted = comment.path !== undefined || comment.line !== undefined;
  const sameSpot = (d: DraftNote) => d.body === comment.body && d.path === comment.path && (d.line ?? undefined) === comment.line;
  const same = (d: DraftNote) => (targeted ? sameSpot(d) || d.body === fileNote(comment) : d.body === comment.body && !d.path);
  const found = drafts.find((d) => !taken.has(d.id) && same(d));
  return found ? { draft: found, text: found.body as string, inline: Boolean(found.path) } : null;
}
