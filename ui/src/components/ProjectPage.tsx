import { useContext } from 'react';
import { Check, RefreshCw } from 'lucide-react';
import { LinkContext, commitUrl } from '../lib/links';
import { useReviews } from '../lib/useReviews';
import type { ContextState, StoredContext } from '../lib/contextApi';
import { useContextActions, useProjectContext } from '../lib/contextApi';
import { toast } from '../lib/toast';
import { ContextSections } from './ContextSections';
import { Badge } from './ui/Badge';
import { Tip } from './ds/Tip';
import { Button } from './ui/Button';
import { Spinner } from './ds/Spinner';

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
// When the version on screen was read from the repository, and who approved it: the title's tip.
const history = (s: StoredContext) => `Learned from ${s.commit.slice(0, 8)} on ${day(s.learnedAt)}.${s.approvedAt ? ` Approved by ${s.approvedBy ?? 'someone'} on ${day(s.approvedAt)}.` : ''}`;

// One project's context: what the factory learned, which version reviews use, and the two
// decisions a person makes about it (approve the draft, learn again). Reviews never use a draft.
// `repo`: the project's address on GitLab, when known: paths and the commit learned link to it.
export function ProjectPage({ state, error, onRetry, busy, onApprove, onLearn, focusPath = null, repo = null }: {
  state: ContextState | null; error: string | null; onRetry: () => void; focusPath?: string | null; repo?: string | null;
  busy: 'approve' | 'learn' | null; onApprove: () => void; onLearn: () => void;
}) {
  // Ticket links come from the app; the repository ones from this project, at the commit learned.
  const links = useContext(LinkContext);
  if (error && !state) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-4 text-sm text-fg-muted">
          <span>The project context could not be loaded ({error}).</span>
          <Button size="sm" onClick={onRetry}>Try again</Button>
        </div>
      </div>
    );
  }
  if (!state) return <div aria-busy="true" className="mx-auto h-64 max-w-5xl animate-pulse px-6 py-8 motion-reduce:animate-none" />;
  const shown = state.draft ?? state.approved;
  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">{shown ? <Tip text={history(shown)}>{state.project}</Tip> : state.project}</h1>
          {state.draft && (
            <Tip text={state.approved ? 'Reviews use the last approved version until you approve this draft.' : 'Reviews do not use it until you approve it.'} className="inline-flex"><Badge tone="warning">Draft to approve</Badge></Tip>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {state.draft && (
            <Button variant="primary" disabled={busy !== null} onClick={onApprove} title="Also approves the commands listed below">
              {busy === 'approve' ? <Spinner className="size-3.5" /> : <Check className="size-3.5" />}Approve draft
            </Button>
          )}
          <Button variant={shown ? undefined : 'primary'} disabled={busy !== null || state.learning} onClick={onLearn} title="Reads the repository and your team's tools into a new draft">
            {state.learning || busy === 'learn' ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
            {state.learning ? 'Learning…' : shown ? 'Learn again' : 'Learn the project'}
          </Button>
        </div>
      </div>
      {shown ? (
        <LinkContext.Provider value={{ ...links, projectUrl: repo, branch: shown.commit }}>
          <ContextSections context={shown.context} focusPath={focusPath} />
        </LinkContext.Provider>
      ) : (
        <p className="mt-16 text-center text-sm text-fg-muted">Learn the project so reviews know its words, features and weak spots. It costs about as much as a review.</p>
      )}
    </div>
  );
}

// The page with its data and its two actions.
// `focusPath`: the critical path a link pointed at (a critical path chip on a review).
export function ProjectView({ projectKey, focusPath = null }: { projectKey: string; focusPath?: string | null }) {
  const { state, error, retry } = useProjectContext(projectKey);
  const repo = useReviews().data?.projects?.find((p) => p.key === projectKey)?.url ?? null;
  const { approve, learn } = useContextActions(projectKey);
  const fail = (what: string) => (err: Error) => toast.error(`${what}: ${err.message}`);
  return (
    <ProjectPage
      state={state} error={error} onRetry={retry} focusPath={focusPath} repo={repo}
      busy={approve.isPending ? 'approve' : learn.isPending ? 'learn' : null}
      onApprove={() => approve.mutate(undefined, { onSuccess: () => toast.success('Approved. Reviews use it now.'), onError: fail('Could not approve') })}
      onLearn={() => learn.mutate(undefined, { onSuccess: () => toast.success('Learning started'), onError: fail('Could not start learning') })}
    />
  );
}
