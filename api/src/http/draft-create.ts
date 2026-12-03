import { warn } from '../log.ts';
import { shortMessage } from './context.ts';

// Puts one comment on GitLab as a draft note: inline on path:line when given, else (or if GitLab
// refuses the anchor) as a general comment that names the file. Throws what GitLab refused.
export async function createDraft(gitlab: any, project: any, mr: any, { body, path, line }: { body: string; path?: string; line?: number }) {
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
    if (hasTarget) text = `\`${path}${line ? `:${line}` : ''}\`\n\n${text}`;
    draft = await gitlab.createDraftNote(project, mr.iid, text);
  }
  return { draft, text, inline };
}
