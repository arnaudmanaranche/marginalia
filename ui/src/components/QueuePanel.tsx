import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { isQuiet, lineOf, type QueueTask, type QueueView } from '../lib/queue';
import { forecastOf } from '../lib/queueForecast';
import { unfold } from '../lib/motion';
import { duration } from '../lib/runs';
import { useNow } from '../lib/useNow';
import { cn, timeAgo } from '../lib/utils';
import { StatusMark } from './ds/StatusMark';
import { BudgetMeter } from './BudgetMeter';
import { QueueTaskRow } from './QueueTaskRow';
import { Button } from './ui/Button';

const SHOWN = 8;
const ROW = 'grid grid-cols-[1rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-2.5 text-left';
const LIST = 'divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface';

function Lane({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-1.5 text-xs font-medium text-fg-muted">{title}</h2>
      <ul className={LIST}>{children}</ul>
    </section>
  );
}

const More = ({ onClick }: { onClick: () => void }) => <li className="px-4 py-2"><Button size="sm" variant="ghost" onClick={onClick}>Show more</Button></li>;

const clock = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// The bot's next check (its status says when): not a task yet, so it does not open.
const CheckRow = ({ at, now }: { at: number; now: number }) => (
  <li className={ROW}>
    <StatusMark state="pending" label="Scheduled" />
    <span className="truncate text-sm">Next check</span>
    <span className="pr-4.5 text-xs tabular-nums text-fg-muted" title={`At ${clock(at)}`}>{at - now < 5000 ? 'any moment' : `in ${duration(at - now)}`}</span>
  </li>
);

// The bot's queue (GLOSSARY: Queue): the day's budget, then what runs and what comes next, then what
// finished. Checks that found nothing are most of the line: they fold into one line, so the tasks
// that did something stand out. Any task opens into its card.
// `nextPollAt`: when the bot checks next, from its status; null when it does not say.
export function QueuePanel({ queue, nextPollAt = null, onOpen }: { queue: QueueView; nextPollAt?: string | null; onOpen: (route: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [quietOpen, setQuietOpen] = useState(false);
  const [shown, setShown] = useState(SHOWN);
  const [quietShown, setQuietShown] = useState(SHOWN);
  const now = useNow(true);
  const line = lineOf(queue.tasks);
  const forecast = forecastOf(queue, now);
  const ended = line.ended.filter((t) => !isQuiet(t));
  const quiet = line.ended.filter(isQuiet);
  const nextCheck = nextPollAt ? Date.parse(nextPollAt) : null;
  // A check already in the line is the next check.
  const checkShown = nextCheck !== null && !line.waiting.some((t) => t.kind === 'poll');
  const next = line.running.length + line.waiting.length > 0 || checkShown;
  const row = (t: QueueTask) => (
    <QueueTaskRow key={t.id} task={t} now={now} slot={forecast.slots.get(t.id)} open={openId === t.id}
      onToggle={() => setOpenId(openId === t.id ? null : t.id)} onOpen={onOpen} />
  );
  return (
    <div className="space-y-6">
      {queue.budget && <BudgetMeter budget={queue.budget} className="w-full sm:w-80" />}
      {next && (
        <Lane title="Now and next">
          {line.running.map(row)}
          {line.waiting.map(row)}
          {checkShown && <CheckRow at={nextCheck!} now={now} />}
        </Lane>
      )}
      {line.ended.length > 0 && (
        <Lane title="Finished">
          {ended.slice(0, shown).map(row)}
          {ended.length > shown && <More onClick={() => setShown(shown + SHOWN * 2)} />}
          {quiet.length > 0 && (
            <li>
              <button type="button" onClick={() => setQuietOpen(!quietOpen)} aria-expanded={quietOpen} className={cn('touch-target w-full transition-colors duration-150 hover:bg-sunken/40', ROW)}>
                <StatusMark state="done" />
                <span className="truncate text-sm">{quiet.length} check{quiet.length > 1 ? 's' : ''} found nothing new</span>
                <span className="flex items-center gap-1 text-xs tabular-nums text-fg-muted">
                  {timeAgo(quiet[0].endedAt)}
                  <ChevronRight className={cn('size-3.5 transition-transform duration-200 motion-reduce:transition-none', quietOpen && 'rotate-90')} aria-hidden />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {quietOpen && (
                  <m.ul {...unfold} className="divide-y divide-line overflow-hidden border-t border-line bg-sunken/30">
                    {quiet.slice(0, quietShown).map(row)}
                    {quiet.length > quietShown && <More onClick={() => setQuietShown(quietShown + SHOWN * 2)} />}
                  </m.ul>
                )}
              </AnimatePresence>
            </li>
          )}
        </Lane>
      )}
      {!next && line.ended.length === 0 && <p className="text-sm text-fg-muted">The queue is empty.</p>}
    </div>
  );
}
