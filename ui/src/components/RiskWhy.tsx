import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Risk } from '../lib/api';
import { cn } from '../lib/utils';
import { RiskBadge } from './RiskBadge';
import { ReviewRisk } from './ReviewRisk';

// The risk badge, and the button that says why: the panel opens over the page, so the tour does
// not move. A plain badge when there is nothing to weigh (low risk, or a review made before the
// axes existed). The panel is placed against the nearest positioned parent.
export function RiskWhy({ risk }: { risk: Risk | null }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  if (!risk?.axes?.length || risk.level === 'low') return <RiskBadge level={risk?.level ?? null} why={risk?.rationale} />;
  return (
    <span ref={root} className="inline-flex">
      <button type="button" aria-expanded={open} aria-label={`Why ${risk.level} risk`} onClick={() => setOpen(!open)} className="touch-target inline-flex items-center gap-0.5 rounded-full">
        <RiskBadge level={risk.level} why={risk.rationale} />
        <ChevronDown aria-hidden className={cn('size-3.5 text-fg-muted transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      {open && (
        <div role="region" aria-label={`Why ${risk.level} risk`} className="absolute left-0 top-full z-40 mt-2 w-full max-w-3xl rounded-xl border border-line bg-surface text-fg shadow-lg">
          <ReviewRisk risk={risk} />
        </div>
      )}
    </span>
  );
}
