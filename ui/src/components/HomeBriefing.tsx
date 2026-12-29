import { AlertTriangle, ArrowRight, OctagonAlert, Lightbulb } from 'lucide-react';
import type { Note } from '../lib/briefing';

const MARK = {
  fail: <OctagonAlert className="size-4 text-fail" aria-label="Needs a look" />,
  warn: <AlertTriangle className="size-4 text-warn" aria-label="Worth a look" />,
  run: <Lightbulb className="size-4 text-run" aria-label="A suggestion" />,
} as const;

// The top of Home (GLOSSARY: Briefing): the heading of what needs you, then only the notes that
// stand out, each with the way to act on it. A quiet day has no notes, and no card saying so.
export function HomeBriefing({ count, known, notes, onOpen }: {
  count: number; known: boolean; notes: Note[]; onOpen: (route: string | null) => void;
}) {
  return (
    <header>
      {/* "Nothing needs you" only once every source answered: before that it would be a false all-clear. */}
      {known || count > 0
        ? <h1 className="text-3xl font-semibold tracking-tight">{count === 0 ? 'Nothing needs you' : 'Needs you'}</h1>
        : <div role="status" className="h-9 w-48 animate-pulse rounded-lg bg-sunken motion-reduce:animate-none"><span className="sr-only">Counting what needs you</span></div>}
      {notes.length > 0 && (
        <ul aria-label="Worth knowing" className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {notes.map((n) => (
            <li key={n.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
              <span className="flex size-4 shrink-0 items-center justify-center">{MARK[n.tone]}</span>
              <span className="min-w-0 flex-1 basis-64">{n.text}</span>
              {n.route !== null && (
                <button type="button" onClick={() => onOpen(n.route)} className="touch-target ml-7 inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-medium underline-offset-2 hover:underline sm:ml-0">
                  {n.action}<ArrowRight className="size-3.5" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
