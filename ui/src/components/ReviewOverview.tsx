import type { Overview } from '../lib/api';

// The change at a glance, before and after, in plain words. The ok dot says which side is new.
export function ReviewOverview({ overview }: { overview: Overview }) {
  return (
    <div className="mt-3 space-y-4 text-sm leading-relaxed">
      <div>
        <h3 className="flex items-center gap-1.5 text-xs font-medium text-fg-muted"><span aria-hidden className="size-1.5 rounded-full bg-idle" />Before</h3>
        <p className="mt-1 text-fg-muted">{overview.before}</p>
      </div>
      <div>
        <h3 className="flex items-center gap-1.5 text-xs font-medium"><span aria-hidden className="size-1.5 rounded-full bg-ok" />After</h3>
        <p className="mt-1">{overview.after}</p>
      </div>
    </div>
  );
}
