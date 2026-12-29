import { useState } from 'react';
import { Skeleton } from 'skullet/react';
import type { Finding, Pushes, Thread } from '../lib/api';
import type { DiffState } from '../lib/useMrDiff';
import { DIFF_SAMPLE_STATE, type ReadyDiff } from '../lib/diffSample';
import { DiffFileView } from './DiffFileView';
import type { Focus } from '../lib/tourFocus';
import { Button } from './ui/Button';
import { Tip } from './ds/Tip';
import type { DiffScope } from '../lib/useMrDiff';
import { PushTimeline, offersChoice } from './PushTimeline';
import { FileStrip } from './FileStrip';

// The code of the current stop: its files from the MR diff, findings inline. Over it, the MR's
// pushes say which code that is: the whole MR, or what came after one push. An earlier review
// shows the code as it saw it.
export function DiffPane({ showAll, shapeId, state, findings, focus, threads: allThreads, scope, pushes, onFrom, onReport, onSelectFinding, onRetry }: { showAll: boolean; shapeId: string; state: DiffState; findings: Finding[]; threads: Thread[]; focus: Focus | null; scope: DiffScope; pushes: Pushes | null; onFrom: (from: string | null) => void; onReport?: (id: string) => void; onSelectFinding: (id: string) => void; onRetry: () => void }) {
  // A bot's note (a CI table, a preview link) is not a conversation about the code: left out.
  const threads = allThreads.filter((t) => !t.notes[0]?.bot);
  // The file a click on its chip points at; a new nonce each time, so the same file can be asked twice.
  const [jump, setJump] = useState<{ path: string; nonce: number } | null>(null);
  const toggle = scope.version !== null
    ? <p className="mb-3 text-xs text-fg-muted">Code from the earlier review</p>
    : pushes && offersChoice(pushes) ? <PushTimeline pushes={pushes} from={scope.from} onFrom={onFrom} onReport={onReport} /> : null;
  if (state.status === 'idle') return null;
  if (state.status === 'error') {
    return (
      <>
        {toggle}
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-4 text-sm text-fg-muted">
          <span>The diff could not be loaded ({state.message}).</span>
          <Button size="sm" onClick={onRetry}>Try again</Button>
        </div>
      </>
    );
  }
  // The files, drawn from the diff loaded or, while it loads, from a sample (or the shape remembered for this
  // stop): one skeleton for both, so what stands in for the code has the size the code had last time.
  const files = (ready: ReadyDiff) => {
    const since = scope.version === null && scope.from !== null;
    // The agent reads every line: with the full diff off, a reader sees what it flagged and what people said.
    const flagged = (path: string, oldPath?: string | null) => findings.some((f) => f.path === path) || threads.some((t) => t.path === path || t.path === oldPath);
    const flaggedFiles = ready.files.filter((f) => flagged(f.path, f.oldPath));
    // A chapter never shows an empty pane: with nothing flagged in its files, it shows them all.
    const shown = showAll || since || flaggedFiles.length === 0 ? ready.files : flaggedFiles;
    const hidden = ready.files.length - shown.length;
    // What a review found sits on the code as it stood then: it only lines up with a diff of that code.
    const inline = since ? [] : findings;
    return (
      <>
        <FileStrip files={shown} findings={inline} onJump={(path) => setJump({ path, nonce: Date.now() })} />
        {ready.approximate && <p className="mb-3 text-xs text-fg-muted">Code may differ slightly from what was reviewed.</p>}
        {!shown.length ? <p className="text-sm text-fg-muted">{since ? 'Nothing in this chapter changed after that push.' : "None of this chapter's files is in the MR diff."}</p> : (
          <div className="space-y-3">
            {shown.map((f, i) => <DiffFileView key={f.path} file={f} findings={inline} threads={since ? [] : threads} defaultOpen={i < 3} focus={focus} jump={jump} onSelectFinding={onSelectFinding} />)}
          </div>
        )}
        {hidden > 0 && shown.length > 0 && <p className="mt-3 text-xs text-fg-muted"><Tip text="Turn on “Show the full diff” in Settings to see them.">{hidden} file{hidden === 1 ? '' : 's'} without comments hidden</Tip></p>}
      </>
    );
  };
  return (
    <>
      {toggle}
      <Skeleton id={shapeId} label="Loading the diff" data={state.status === 'ready' ? state : null} sample={DIFF_SAMPLE_STATE}>{files}</Skeleton>
    </>
  );
}
