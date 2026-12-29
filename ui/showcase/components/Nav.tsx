import { useEffect, useRef } from 'react';
import { PanelLeftClose, Search } from 'lucide-react';
import { Segmented } from '../../src/components/ds/Segmented';
import { Logo } from '../../src/components/Logo';
import { CHOICES, useTheme } from '../../src/lib/theme';
import { cn } from '../../src/lib/utils';
import { hrefOf, LINKS } from '../lib/route';

const GROUPS = ['Start', 'Components', 'Blocks'] as const;

// The site's way around: search, every page by group, and the theme.
export function Nav({ path, onSearch, onHide, hideLabel }: { path: string; onSearch: () => void; onHide: () => void; hideLabel: string }) {
  const [theme, setTheme] = useTheme();
  const list = useRef<HTMLElement>(null);
  // Arriving by a link or the search, the current page is in view in the list too.
  useEffect(() => {
    list.current?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' });
  }, [path]);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <a href={hrefOf('')} aria-current={path === '' ? 'page' : undefined} className="flex items-center gap-2 text-sm font-semibold"><Logo className="size-5" />Marginalia UI</a>
        <button type="button" onClick={onHide} aria-label={hideLabel} data-tip={hideLabel} className="touch-target inline-flex size-7 items-center justify-center rounded-md text-fg-subtle hover:bg-sunken"><PanelLeftClose className="size-4" /></button>
      </div>
      <div className="px-3 pb-2">
        <button type="button" onClick={onSearch} data-tip="Search (⌘K or Ctrl K)" className="touch-target flex w-full items-center gap-2 rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 text-sm text-fg-muted hover:bg-sunken">
          <Search className="size-4 text-fg-subtle" aria-hidden />Search
        </button>
      </div>
      <nav ref={list} aria-label="Pages" className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
        {GROUPS.map((group) => (
          <div key={group} className="mb-4">
            {group !== 'Start' && <p className="px-2 pb-1 text-xs text-fg-muted">{group}</p>}
            <ul>
              {LINKS.filter((l) => l.group === group).map((l) => (
                <li key={l.path}>
                  <a href={hrefOf(l.path)} aria-current={l.path === path ? 'page' : undefined} className={cn('touch-target flex items-center rounded-lg px-2 py-1.5 text-sm', l.path === path ? 'bg-sunken font-medium' : 'text-fg-muted hover:bg-sunken hover:text-zinc-900 dark:hover:text-zinc-100')}>{l.name}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-3"><Segmented label="Theme" value={theme} onChange={setTheme} options={CHOICES} /></div>
    </div>
  );
}
