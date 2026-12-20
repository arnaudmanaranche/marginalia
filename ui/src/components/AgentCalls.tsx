import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Check, CornerDownRight } from 'lucide-react';
import type { ToolCallRecord } from '../lib/api';
import { callState } from '../lib/agents';
import type { Span } from '../lib/trace';
import { glide, precise } from '../lib/agentStory';
import { unfold, widen } from '../lib/motion';
import { cn } from '../lib/utils';
import { Segmented } from './ds/Segmented';
import { StatusMark } from './ds/StatusMark';
import { ToolChip } from './ds/ToolChip';

const VIEWS = [{ id: 'story', label: 'Story' }, { id: 'steps', label: 'Steps' }] as const;
const TICKS = [0, 1];
const FILL: Record<Span['state'], string> = { done: 'bg-fg-subtle/50', running: 'bg-run/70', failed: 'bg-fail/80', skipped: 'bg-idle/40', pending: 'bg-idle/25' };

// An agent's tool calls as a waterfall, oldest first: each call is a row with its state, what it did
// in a sentence, and its own bar on the agent's clock, so where the time went reads at a glance. A
// call a sub-agent made is set in; a failed one carries its error under it. Three-quarters of a
// screen at most (eight rows), the rest scrolling; while the agent runs, the list follows the newest
// call unless the person scrolled up. A click opens a call's card in place. Two views of the same
// rows: the story, plain sentences for whoever the agent works for, and the steps, each with the
// name of the tool for whoever built it.
export function AgentCalls({ calls, spans, total, tick, hold, running }: { calls: ToolCallRecord[]; spans: Span[]; total: number; tick: number; hold: boolean; running: boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<'story' | 'steps'>('story');
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  useEffect(() => {
    const el = box.current;
    if (el && running && pinned.current) el.scrollTop = el.scrollHeight;
  }, [calls.length, running]);
  // While a replay refills the list, keep the height the finished list had, so the card neither
  // collapses when the replay starts nor jumps as rows return.
  const rest = useRef(0);
  useLayoutEffect(() => { if (!hold && box.current) rest.current = box.current.offsetHeight; });
  if (!calls.length) return <p className="px-3 py-2 text-xs text-fg-muted">{running ? 'No tool called yet.' : 'It called no tool.'}</p>;
  const at = new Map(spans.map((s) => [s.id, s]));
  return (
    <div>
      <div className="flex justify-end px-3 pt-2"><Segmented label="View of the calls" options={[...VIEWS]} value={view} onChange={setView} /></div>
      <div aria-hidden className="hidden h-4 grid-cols-[0.875rem_minmax(0,45%)_minmax(0,1fr)_3rem] gap-x-2 px-3 pt-1 text-[11px] text-fg-muted sm:grid">
        <span className="relative col-start-3 block">
          {TICKS.map((t) => (
            <span key={t} className="absolute top-0 whitespace-nowrap tabular-nums" style={{ left: `${t * 100}%`, transform: t === 1 ? 'translateX(-100%)' : t === 0 ? undefined : 'translateX(-50%)' }}>{precise(total * t)}</span>
          ))}
        </span>
      </div>
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        style={hold ? { minHeight: rest.current } : undefined}
        className={cn('overflow-y-auto', openId ? 'max-h-96' : 'max-h-72')}
      >
        <ul aria-label="Tool calls" aria-live={running ? 'polite' : undefined}>
          <AnimatePresence initial={false}>
          {calls.map((c) => {
            const open = openId === c.id;
            const s = at.get(c.id);
            const state = s?.state ?? callState(c, running);
            const took = s ? precise(s.end - s.start) : null;
            return (
              <m.li key={c.id} {...unfold} className={cn('overflow-hidden', open && 'bg-sunken/40')}>
                <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : c.id)}
                  className="touch-target grid min-h-9 w-full grid-cols-[0.875rem_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-3 py-1.5 text-left text-xs hover:bg-sunken/40 sm:grid-cols-[0.875rem_minmax(0,45%)_minmax(0,1fr)_3rem]">
                  {state === 'done'
                    ? <Check className="size-3.5 text-fg-subtle" strokeWidth={2} role="img" aria-label="Done" />
                    : <StatusMark state={state} size={14} label={state === 'skipped' ? 'No result' : undefined} />}
                  <span className={cn('flex min-w-0 items-center gap-1.5', c.sub && 'pl-3')}>
                    {c.sub && <CornerDownRight className="size-3 shrink-0 text-fg-subtle" aria-label="Sub-agent" />}
                    <AnimatePresence initial={false}>
                      {view === 'steps' && <m.span key="tool" {...widen} className="flex shrink-0 overflow-hidden"><ToolChip name={c.tool} /></m.span>}
                    </AnimatePresence>
                    <span className={'truncate'} title={c.what}>{c.what}</span>
                  </span>
                  <span className="text-right tabular-nums text-fg-muted sm:order-last">{took ?? (state === 'running' ? '…' : '–')}</span>
                  <span aria-hidden className="relative col-span-3 block h-1.5 rounded-full bg-sunken/70 sm:col-span-1">
                    {s && (
                      <span
                        className={cn('absolute inset-y-0 overflow-hidden rounded-full transition-[left,width] motion-reduce:transition-none', FILL[s.state])}
                        style={{ ...glide(tick), left: `${(s.start / total) * 100}%`, width: `max(3px, ${(Math.max(0, s.end - s.start) / total) * 100}%)` }}
                      />
                    )}
                  </span>
                </button>
                {c.error && !open && <p className="truncate px-3 pb-1.5 pl-[2.125rem] font-mono text-[11px] text-fail/80" title={c.error}>{c.error}</p>}
                {open && (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 px-3 pt-0.5 pb-2.5 pl-[2.125rem] text-xs">
                    <dt className="text-fg-muted">Tool</dt><dd><ToolChip name={c.tool} /></dd>
                    <dt className="text-fg-muted">What</dt><dd className="break-words">{c.what}</dd>
                    <dt className="text-fg-muted">Started</dt><dd className="tabular-nums">+{precise(s?.start ?? 0)}</dd>
                    <dt className="text-fg-muted">Took</dt><dd className="tabular-nums">{c.ms !== null ? precise(c.ms) : state === 'running' ? 'still running' : 'no result: the run ended first'}</dd>
                    <dt className="text-fg-muted">By</dt><dd>{c.sub ? 'a sub-agent' : 'the agent'}</dd>
                    {c.error && <><dt className="text-fail">Error</dt><dd className="break-words font-mono text-[11px] text-fail">{c.error}</dd></>}
                  </dl>
                )}
              </m.li>
            );
          })}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
