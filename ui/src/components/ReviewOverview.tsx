import { ArrowRight, ChevronRight } from 'lucide-react';
import type { Overview } from '../lib/api';
import { usePersistentState } from '../lib/layout';
import { KEY_PREFIX } from '../lib/storage';
import { cn } from '../lib/utils';

// Below this window height, the header, this panel and the risk line leave the tour too little room.
const ROOMY = 800;

// The change at a glance, before and after, in plain words: the first thing to read. One panel
// split by a hairline; the arrow and the ok dot say which way the change went. It folds to its title,
// by default on a short window; once a person opens or folds it, that choice is kept.
export function ReviewOverview({ overview }: { overview: Overview }) {
  const [choice, setChoice] = usePersistentState<boolean | null>(`${KEY_PREFIX}overview-open`, null);
  const open = choice ?? window.innerHeight >= ROOMY;
  return (
    <section aria-label="Before and after" className="mb-4 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setChoice(!open)} className="touch-target flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-medium text-fg-muted">
          <ChevronRight aria-hidden className={cn('size-3.5 shrink-0 transition-transform motion-reduce:transition-none', open && 'rotate-90')} />
          Before and after
        </button>
      </h2>
      {open && (
        <div className="grid border-t border-line md:grid-cols-[1fr_auto_1fr]">
          <div className="p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-medium text-fg-muted"><span aria-hidden className="size-1.5 rounded-full bg-idle" />Before</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{overview.before}</p>
          </div>
          <span className="hidden items-center border-x border-line px-2 md:flex" aria-hidden><ArrowRight className="size-4 text-fg-subtle" /></span>
          <div className="border-t border-line p-4 md:border-t-0">
            <h3 className="flex items-center gap-1.5 text-xs font-medium"><span aria-hidden className="size-1.5 rounded-full bg-ok" />After</h3>
            <p className="mt-1.5 text-sm leading-relaxed">{overview.after}</p>
          </div>
        </div>
      )}
    </section>
  );
}
