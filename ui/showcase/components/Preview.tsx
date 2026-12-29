import { useState, type MouseEvent, type ReactNode } from 'react';
import { Segmented } from '../../src/components/ds/Segmented';
import { cn } from '../../src/lib/utils';
import { Code } from './Code';

type View = 'preview' | 'code';

// A component on show may link to a review or a file of the studio, which this site does not have.
export function keepOnPage(e: MouseEvent) {
  const link = (e.target as Element).closest('a');
  const to = link?.getAttribute('href') ?? '';
  if (/^(#|\/)/.test(to)) e.preventDefault();
}

// Something live, with its code one click away. `code` is null while it loads.
export function Preview({ children, code, label, aside, wide = false }: { children: ReactNode; code: string | null; label: string; aside?: ReactNode; wide?: boolean }) {
  const [view, setView] = useState<View>('preview');
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-2">
        <Segmented label={`${label}: preview or code`} value={view} onChange={setView} options={[{ id: 'preview', label: 'Preview' }, { id: 'code', label: 'Code' }]} />
        {aside}
      </div>
      {view === 'code' ? code !== null && <Code code={code} /> : (
        <div onClickCapture={keepOnPage} className={cn('relative bg-canvas', wide ? 'overflow-x-auto p-4 sm:p-6' : 'flex min-h-56 items-center justify-center p-6')}>{children}</div>
      )}
    </div>
  );
}
