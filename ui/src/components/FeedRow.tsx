import { ChevronRight } from 'lucide-react';

// A line of the feed that is not a review: a mark, what needs doing, and where a click leads. `detail`
// is an error to read; a `hint` is help, kept in the row's tooltip.
// Same rhythm as a review row so the Needs-you list reads as one list.
export function FeedRow({ mark, title, detail, hint, onOpen }: { mark: React.ReactNode; title: React.ReactNode; detail?: React.ReactNode; hint?: string; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen} title={hint} className="touch-target flex w-full items-center gap-4 bg-surface px-4 py-2.5 text-left text-sm transition-colors duration-150 hover:bg-sunken/40">
        <span className="flex size-4 shrink-0 items-center justify-center">{mark}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{title}</span>
          {detail && <span className="block truncate text-xs text-fg-muted">{detail}</span>}
        </span>
        <ChevronRight className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
      </button>
    </li>
  );
}
