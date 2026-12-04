import { warn } from '../log.ts';
import { shortMessage } from './context.ts';

type Comment = { body: string; path?: string; line?: number };

const fileNote = ({ body, path, line }: Comment) => `\`${path}${line ? `:${line}` : ''}\`\n\n${body}`;

// The draft a call left on GitLab whose answer never came back (a timeout after GitLab kept it): it
// is this comment already, and adding it again would publish it twice. `taken` holds the drafts that
// are recorded for another comment, so two comments with the same words stay two.
export function leftOverDraft(drafts: any[], comment: Comment, taken: Set<unknown>) {
  const targeted = comment.path !== undefined || comment.line !== undefined;
  const sameSpot = (d: any) => d.body === comment.body && d.path === comment.path && (d.line ?? undefined) === comment.line;
  const same = (d: any) => (targeted ? sameSpot(d) || d.body === fileNote(comment) : d.body === comment.body && !d.path);
  const found = drafts.find((d) => !taken.has(d.id) && same(d));
  return found ? { draft: found, text: found.body as string, inline: Boolean(found.path) } : null;
}

type Kept = () => Promise<ReturnType<typeof leftOverDraft>>;

// Puts one comment on GitLab as a draft note: inline on path:line when given, else (or if GitLab
// refuses the anchor) as a general comment that names the file. Throws what GitLab refused. A draft
// already there for this comment is reused, before the call and after it failed: GitLab may have
// kept it without answering. If the drafts cannot be listed before, nothing is created: a draft
// may be there, and a second one would be published too. After a failure the call's own error wins.
export async function createDraft(gitlab: any, project: any, mr: any, comment: Comment, taken: Set<unknown> = new Set()) {
  const left = leftOverDraft(await gitlab.listDraftNotes(project, mr.iid), comment, taken);
  if (left) return left;
  const kept: Kept = async () => leftOverDraft(await gitlab.listDraftNotes(project, mr.iid).catch(() => []), comment, taken);
  try {
    return await postDraft(gitlab, project, mr, comment, kept);
  } catch (err) {
    const found = await kept();
    if (found) return found;
    throw err;
  }
}

// `kept` finds the draft a failed call left behind, so the general fallback never doubles an inline one.
async function postDraft(gitlab: any, project: any, mr: any, comment: Comment, kept: Kept) {
  const { body, path, line } = comment;
  const hasTarget = path !== undefined || line !== undefined;
  let draft;
  let text = body;
  let inline = false;
  if (hasTarget) {
    try {
      draft = await gitlab.createInlineDraftNote(project, mr.iid, text, path, line);
      inline = true;
    } catch (err) {
      const found = await kept();
      if (found) return found;
      // Typically a line outside the diff (400): keep the comment, drop the anchor.
      warn({ ...mr, project }, `Inline draft on ${path}${line ? `:${line}` : ''} failed, adding a general note: ${shortMessage(err).slice(0, 200)}`);
    }
  }
  if (!inline) {
    if (hasTarget) text = fileNote(comment);
    draft = await gitlab.createDraftNote(project, mr.iid, text);
  }
  return { draft, text, inline };
}
