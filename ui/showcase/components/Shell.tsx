import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Menu, PanelLeftOpen, Search } from 'lucide-react';
import { Logo } from '../../src/components/Logo';
import { readStored, writeStored } from '../../src/lib/storage';
import { useModalFocus } from '../../src/lib/useModalFocus';
import { useScrollLock } from '../../src/lib/useScrollLock';
import { cn } from '../../src/lib/utils';
import { hrefOf } from '../lib/route';
import { Nav } from './Nav';
import { SearchDialog } from './SearchDialog';

const HIDDEN_KEY = 'marginalia-ui:nav-hidden';
const ICON = 'touch-target inline-flex size-9 items-center justify-center rounded-lg text-fg-subtle hover:bg-sunken';

function Drawer({ path, onSearch, onClose }: { path: string; onSearch: () => void; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useModalFocus(true, panel);
  return (
    <div role="presentation" onClick={onClose} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="fixed inset-0 z-40 bg-black/40 md:hidden">
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Pages" onClick={(e) => e.stopPropagation()} className="h-full w-72 max-w-[85vw] border-r border-line bg-canvas">
        <Nav path={path} onSearch={onSearch} onHide={onClose} hideLabel="Close" />
      </div>
    </div>
  );
}

// The sidebar beside the page; under 768px, a bar whose menu opens it as a drawer.
export function Shell({ path, children }: { path: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(() => readStored(HIDDEN_KEY) === '1');
  const [open, setOpen] = useState<'search' | 'drawer' | null>(null);
  const hide = (next: boolean) => {
    writeStored(HIDDEN_KEY, next ? '1' : null);
    setHidden(next);
  };
  useEffect(() => setOpen(null), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      setOpen((now) => (now === 'search' ? null : 'search'));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  const search = () => setOpen('search');
  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-line bg-canvas px-2 md:hidden">
        <button type="button" aria-label="Pages" onClick={() => setOpen('drawer')} className={ICON}><Menu className="size-5" /></button>
        <a href={hrefOf('')} className="flex flex-1 items-center gap-2 text-sm font-semibold"><Logo className="size-5" />Marginalia UI</a>
        <button type="button" aria-label="Search" onClick={search} className={ICON}><Search className="size-5" /></button>
      </header>
      {!hidden && <div className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-line md:block"><Nav path={path} onSearch={search} onHide={() => hide(true)} hideLabel="Hide the sidebar" /></div>}
      {hidden && <button type="button" onClick={() => hide(false)} aria-label="Show the sidebar" data-tip="Show the sidebar" className={cn(ICON, 'fixed top-3 left-3 z-20 hidden border border-line bg-surface md:inline-flex')}><PanelLeftOpen className="size-4" /></button>}
      <main className={cn(hidden ? 'md:pl-14' : 'md:pl-60')}>{children}</main>
      {open === 'drawer' && <Drawer path={path} onSearch={search} onClose={() => setOpen(null)} />}
      {open === 'search' && <SearchDialog onClose={() => setOpen(null)} />}
    </>
  );
}
