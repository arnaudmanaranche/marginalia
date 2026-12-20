import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Square } from 'lucide-react';
import { callSpans, tokens, type Agent } from '../lib/agents';
import { duration } from '../lib/runs';
import { useNow } from '../lib/useNow';
import { cn } from '../lib/utils';
import { axisEnd, headline, slicesOf, spansAt } from '../lib/agentStory';
import { REPLAY_TICK, useReplay } from '../lib/useReplay';
import { AgentCalls } from './AgentCalls';
import { AgentStory } from './AgentStory';
import { LivePill, type LiveTone } from './ds/LivePill';
import { ToolChips } from './ds/ToolChip';

const PILL: Record<Agent['state'], { tone: LiveTone; label: string }> = {
  running: { tone: 'run', label: 'Running' }, done: { tone: 'ok', label: 'Finished' }, failed: { tone: 'fail', label: 'Failed' },
  pending: { tone: 'idle', label: 'Waiting' }, skipped: { tone: 'idle', label: 'Skipped' },
};

const money = (usd: number) => `$${usd.toFixed(usd < 1 ? 3 : 2)}`;

// One agent at work (a stage that ran Claude), as a card: who it is (the stage, its model), its state
// and the bill so far, its run told as a sentence and a bar of where the time went, then every tool
// call as a row of a waterfall on its own clock, each opening its card. Folds into one bar with the
// tools it used.
export function AgentMonitor({ agent, defaultFolded = false }: { agent: Agent; defaultFolded?: boolean }) {
  const [folded, setFolded] = useState(defaultFolded);
  const running = agent.state === 'running';
  const now = useNow(running);
  const full = callSpans(agent, now);
  const replay = useReplay(full.total);
  const pill = PILL[agent.state];
  const u = agent.usage;
  const mark = (
    <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-md bg-sunken font-mono text-[11px] font-semibold text-fg-muted ring-1 ring-inset ring-line-strong">
      {(u?.model ?? agent.label).replace(/^claude-/, '').charAt(0).toUpperCase()}
    </span>
  );
  const cost = u ? <span className={cn('tabular-nums text-xs text-fg-muted', running && 'shimmer rounded')}>{money(u.usd)}</span> : null;

  if (folded) {
    return (
      <button type="button" onClick={() => setFolded(false)} aria-expanded={false} aria-label={`${agent.label}: ${pill.label}, open`}
        className="touch-target flex w-full items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 text-left hover:bg-sunken/40">
        {mark}
        <span className="min-w-0 flex-1 truncate text-sm">{agent.label}</span>
        <ToolChips names={agent.tools} max={4} />
        <LivePill tone={pill.tone} label={pill.label} live={running} />
        {cost}
        <ChevronRight className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
      </button>
    );
  }
  const replaying = replay.at !== null;
  const elapsed = replay.at ?? full.total;
  const spans = replaying ? spansAt(full.spans, elapsed) : full.spans;
  const live = running || replaying;
  const tick = replaying ? REPLAY_TICK : running ? 1000 : 0;
  const slices = slicesOf(spans, elapsed);
  const axis = live ? axisEnd(elapsed) : elapsed;
  const shown = replaying ? agent.calls.filter((c) => spans.some((x) => x.id === c.id)) : agent.calls;
  const again = !running && agent.calls.length > 0 && (
    <button type="button" onClick={replaying ? replay.stop : replay.start} className="touch-target inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-fg-subtle hover:bg-sunken hover:text-zinc-900 dark:hover:text-zinc-100">
      {replaying ? <Square className="size-3" aria-hidden /> : <RotateCcw className="size-3" aria-hidden />}{replaying ? 'Stop' : 'Replay'}
    </button>
  );
  return (
    <article aria-label={agent.label} className={cn('overflow-hidden rounded-xl border bg-surface', agent.state === 'failed' ? 'border-fail/40' : 'border-line')}>
      <header className="flex items-center gap-2.5 px-3 pt-3">
        {mark}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{agent.label}</p>
          <p className="truncate text-xs text-fg-muted">{u?.model ?? 'Claude'}{u && u.calls > 1 ? ` · ${u.calls} sessions` : ''}</p>
        </div>
        <LivePill tone={(live ? PILL.running : pill).tone} label={(live ? PILL.running : pill).label} live={live} />
        {cost}
        <button type="button" onClick={() => setFolded(true)} aria-label="Fold away" className="touch-target rounded-md p-1 text-fg-subtle hover:bg-sunken"><ChevronDown className="size-4" aria-hidden /></button>
      </header>

      <AgentStory className="mt-3" story={headline(live ? 'running' : agent.state, elapsed, slices)} slices={slices} axis={axis} tick={tick} aside={again || undefined} />
      {running && !agent.current && agent.step && <p className="mx-3 mt-1.5 truncate text-xs italic text-fg-muted" title={agent.step}>{agent.step}</p>}

      <div className="px-3 pt-2.5">
        {u && (
          <p className="flex flex-wrap gap-x-3 text-[11px] tabular-nums text-fg-muted">
            <span>{u.turns} turns</span><span>in {tokens(u.inputTokens)}</span><span>out {tokens(u.outputTokens)}</span>
            <span>cache {tokens(u.cacheReadTokens)}</span>{u.ms > 0 && <span>Claude {duration(u.ms)}</span>}
          </p>
        )}
      </div>
      <div className="mt-2 border-t border-line"><AgentCalls calls={shown} spans={spans} total={axis} tick={tick} hold={replaying} running={live} /></div>
    </article>
  );
}
