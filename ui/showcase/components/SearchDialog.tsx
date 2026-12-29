import { useRef } from 'react';
import { Command } from 'cmdk';
import { useModalFocus } from '../../src/lib/useModalFocus';
import { useScrollLock } from '../../src/lib/useScrollLock';
import { hrefOf, LINKS } from '../lib/route';

const GROUP = '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-fg-muted';

// Every word typed is somewhere in the page's name or purpose.
const matches = (value: string, search: string, keywords: string[] = []) => {
  const text = [value, ...keywords].join(' ').toLowerCase();
  return search.toLowerCase().split(/\s+/).every((word) => text.includes(word)) ? 1 : 0;
};

// Goes to any page by its name or what it is for.
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useModalFocus(true, dialog, { initial: 'input' });
  const go = (path: string) => {
    onClose();
    window.location.hash = hrefOf(path);
  };
  return (
    <div role="presentation" onClick={onClose} className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[15vh]">
      <div ref={dialog} role="dialog" aria-modal="true" aria-label="Search the site" className="w-full max-w-xl" onClick={(e) => e.stopPropagation()}>
        <Command label="Search the site" filter={matches} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
          <Command.Input placeholder="Search components and blocks" className="w-full border-b border-line bg-transparent px-4 py-3 text-sm outline-none placeholder:text-fg-muted" />
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-fg-muted">No page matches</Command.Empty>
            {(['Start', 'Components', 'Blocks'] as const).map((group) => (
              <Command.Group key={group} heading={group} className={GROUP}>
                {LINKS.filter((l) => l.group === group).map((l) => (
                  <Command.Item key={l.path} value={l.path} keywords={[l.name, l.summary]} onSelect={() => go(l.path)} className="touch-target flex cursor-pointer items-baseline gap-3 rounded-lg px-3 py-2 text-sm aria-selected:bg-sunken">
                    <span className="shrink-0">{l.name}</span><span className="min-w-0 truncate text-xs text-fg-muted">{l.summary}</span>
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
