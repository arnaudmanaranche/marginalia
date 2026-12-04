import { warn } from '../log.ts';
import { shortMessage } from './context.ts';
import type { DraftNote } from '@worldia/marginalia-contract';
import { fileNote, leftOverDraft, type Comment } from '../draft-match.ts';

// What creating a draft asks of GitLab: a narrow slice of the client (project and MR are the shared
// `any` shapes of the migration debt).
export interface DraftClient {
  listDraftNotes(project: any, iid: any): Promise<DraftNote[]>;
  createInlineDraftNote(project: any, iid: any, body: string, path: any, line: any): Promise<{ id: any }>;
  createDraftNote(project: any, iid: any, body: string): Promise<{ id: any }>;
}

type Kept = () => Promise<ReturnType<typeof leftOverDraft>>;

// Puts one comment on GitLab as a draft note: inline on path:line when given, else (or if GitLab
// refuses the anchor) as a general comment that names the file. Throws what GitLab refused. A draft
// already there for this comment is reused, before the call and after it failed: GitLab may have
// kept it without answering. If the drafts cannot be listed before, nothing is created: a draft
// may be there, and a second one would be published too. After a failure the call's own error wins.
export async function createDraft(gitlab: DraftClient, project: any, mr: any, comment: Comment, taken: Set<unknown> = new Set()) {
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
async function postDraft(gitlab: DraftClient, project: any, mr: any, comment: Comment, kept: Kept) {
  const { body, path, line } = comment;
  const hasTarget = path !== undefined || line !== undefined;
  if (hasTarget) {
    try {
      return { draft: await gitlab.createInlineDraftNote(project, mr.iid, body, path, line), text: body, inline: true };
    } catch (err) {
      const found = await kept();
      if (found) return found;
      // Typically a line outside the diff (400): keep the comment, drop the anchor.
      warn({ ...mr, project }, `Inline draft on ${path}${line ? `:${line}` : ''} failed, adding a general note: ${shortMessage(err).slice(0, 200)}`);
    }
  }
  const text = hasTarget ? fileNote(comment) : body;
  return { draft: await gitlab.createDraftNote(project, mr.iid, text), text, inline: false };
}
