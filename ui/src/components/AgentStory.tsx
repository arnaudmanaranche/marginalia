import { glide, precise, type Kind, type Slice } from '../lib/agentStory';
import { cn } from '../lib/utils';

const KINDS: Kind[] = ['thinking', 'tools', 'failed'];
const FILL: Record<Kind, string> = { thinking: 'bg-run/30', tools: 'bg-fg-muted/40', failed: 'bg-fail/60' };
const NAME: Record<Kind, string> = { thinking: 'Thinking', tools: 'Tools', failed: 'Failed' };

// The agent's run in one sentence and one bar: how long it has been going and where the time went,
// then the same time split by kind (thinking between calls, tools, failed calls) across the axis,
// each with its total. The sentence rewrites itself as the run goes and the bar grows with it; what
// the axis has yet to fill stays an empty track. All three kinds always have their segment (empty
// until it happens) so one that appears grows from nothing, and its legend entry opens in its own
// width. `tick` is how often the numbers change, for the glide. `aside` is the replay button: the
// same story played again from the start, at speed.
export function AgentStory({ story, slices, axis, tick, aside, className }: { story: { lead: string; rest: string }; slices: Slice[]; axis: number; tick: number; aside?: React.ReactNode; className?: string }) {
  const ms = (k: Kind) => slices.find((s) => s.kind === k)?.ms ?? 0;
  return (
    <div className={cn('px-3', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm tabular-nums">{story.lead}{story.rest && <span className="text-fg-muted">, {story.rest}.</span>}</p>
        {aside}
      </div>
      <div aria-hidden className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-sunken/70">
        {KINDS.map((k) => (
          <span key={k} className={cn('h-full shrink-0 transition-[width] motion-reduce:transition-none', FILL[k])} style={{ width: `${(ms(k) / axis) * 100}%`, ...glide(tick) }} />
        ))}
      </div>
      <p className="mt-1.5 flex min-h-4 text-[11px] text-fg-muted">
        {KINDS.map((k) => (
          <span key={k} className={cn('inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-200 ease-out motion-reduce:transition-none', ms(k) > 0 ? 'mr-3 max-w-40 opacity-100' : 'mr-0 max-w-0 opacity-0')}>
            <span aria-hidden className={cn('size-1.5 shrink-0 rounded-[2px]', FILL[k])} />{NAME[k]} <span className="tabular-nums">{precise(ms(k))}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
