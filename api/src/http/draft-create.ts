import { warn } from '../log.ts';
import { shortMessage } from './context.ts';

type Comment = { body: string; path?: string; line?: number };

const fileNote = ({ body, path, line }: Comment) => `\`${path}${line ? `:${line}` : ''}\`\n\n${body}`;

// The draft a call left on GitLab whose answer never came back (a timeout after GitLab kept it): it
// is this comment already, and adding it again would publish it twice. `taken` holds the drafts that
// are recorded for another comment, so two comments with the same words stay two.
export function leftOverDraft(drafts: any[], comment: Comment, taken: Set<unknown>) {
  const targeted = comment.path !== undefined || comment.line !== undefined;
  const same = (d: any) => (targeted ? (d.body === comment.body && d.path === comment.path) || d.body === fileNote(comment) : d.body === comment.body && !d.path);
  const found = drafts.find((d) => !taken.has(d.id) && same(d));
  return found ? { draft: found, text: found.body as string, inline: Boolean(found.path) } : null;
}

// Puts one comment on GitLab as a draft note: inline on path:line when given, else (or if GitLab
// refuses the anchor) as a general comment that names the file. Throws what GitLab refused. A draft
// already there for this comment is reused, before the call and after it failed: GitLab may have
// kept it without answering. A failed listing only means none is known.
export async function createDraft(gitlab: any, project: any, mr: any, comment: Comment, taken: Set<unknown> = new Set()) {
  const known = async () => leftOverDraft(await gitlab.listDraftNotes(project, mr.iid).catch(() => []), comment, taken);
  const left = await known();
  if (left) return left;
  try {
    return await create(gitlab, project, mr, comment);
  } catch (err) {
    const kept = await known();
    if (kept) return kept;
    throw err;
  }
}

async function create(gitlab: any, project: any, mr: any, comment: Comment) {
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
