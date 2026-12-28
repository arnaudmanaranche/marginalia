import { useMemo, useRef, useState } from 'react';
import type { PostedInfo, Reply, Thread } from '../lib/api';
import { byPlace } from '../lib/replies';
import type { Focus } from '../lib/tourFocus';
import type { FixesState } from '../lib/useFixes';
import { useMrDiff, usePushes, type DiffScope } from '../lib/useMrDiff';
import { DiffPane } from './DiffPane';
import { diffShapeId } from '../lib/diffSample';
import { FixesPanel } from './FixesPanel';
import { RepliesPanel } from './RepliesPanel';

// My own MR, read as the author: no tour of stops, the reviewer threads to answer instead, file by
// file, with the fixes to push over them. On the right, the MR diff with what people said on it;
// pointing at a thread brings its line there.
export function ReplyBoard({ slug, iid, threads, open, replies, posted, fixes, locked, reload, refreshKey, showFullDiff, onReport }: {
  slug: string;
  iid: string | number;
  // Every thread of the MR, for the diff; `open` are the ones a reviewer is waiting on me for.
  threads: Thread[];
  open: Thread[];
  replies: Reply[];
  posted: Record<string, PostedInfo>;
  fixes: FixesState;
  locked: boolean;
  reload: () => void;
  refreshKey: string | undefined;
  showFullDiff: boolean;
  onReport?: (id: string) => void;
}) {
  const ordered = useMemo(() => byPlace(open), [open]);
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const nonce = useRef(0);
  const select = (id: string) => {
    setSelected(id);
    setFocus({ id, source: 'list', nonce: ++nonce.current });
  };
  const pushes = usePushes(slug, refreshKey);
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const scope: DiffScope = { version: null, from: picked === undefined ? pushes?.defaultFrom ?? null : picked };
  const { state: diff, retry } = useMrDiff(slug, '', refreshKey, scope);

  return (
    <div className="mb-6 grid gap-4 lg:mb-0 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <section aria-label="Reviewer threads" className="rounded-lg border border-line bg-surface px-4 pb-4 lg:h-full lg:overflow-y-auto">
        <h2 className="sticky top-0 z-10 -mx-4 bg-surface px-4 py-3 text-xs font-medium text-fg-muted">Reviewer threads</h2>
        {/* Only when there is something to do about the fixes: none made, or all on the MR, is no news. */}
        {(fixes.error || fixes.fixes?.state === 'ready' || fixes.fixes?.state === 'outdated') && (
          <div className="mb-4">
            <h3 className="mb-2 text-sm font-semibold">Fixes to push</h3>
            <FixesPanel slug={slug} iid={iid} locked={locked} state={fixes} />
          </div>
        )}
        <RepliesPanel slug={slug} threads={ordered} replies={replies} posted={posted} fixes={fixes.fixes} onFixes={fixes.setFixes} locked={locked} reload={reload} selected={selected} onSelect={select} />
      </section>
      <div className="min-w-0 lg:h-full lg:overflow-y-auto lg:pr-1">
        <DiffPane showAll={showFullDiff} shapeId={diffShapeId(slug, '', scope)} state={diff} findings={[]} threads={threads} focus={focus} scope={scope} pushes={pushes} onFrom={setPicked} onReport={onReport} onSelectFinding={() => {}} onRetry={retry} />
      </div>
    </div>
  );
}
