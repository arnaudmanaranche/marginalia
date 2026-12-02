import type { RunSummary } from '../lib/api';
import { runLabel } from '../lib/runs';

// The history of the bot's runs on a review, newest first: pick one to read what it did, with its
// agents. The first is "latest"; the list is the runs the bot kept.
export function RunPicker({ runs, value, now, onChange }: { runs: RunSummary[]; value: string; now: number; onChange: (id: string) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs text-fg-muted">
      <span className="shrink-0">Run</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="touch-target min-w-0 flex-1 truncate rounded-md border border-line bg-surface px-2 py-1 text-xs text-zinc-900 dark:text-zinc-100">
        {runs.map((r, i) => <option key={r.id} value={r.id}>{i === 0 ? 'Latest · ' : ''}{runLabel(r, now)}</option>)}
      </select>
    </label>
  );
}
