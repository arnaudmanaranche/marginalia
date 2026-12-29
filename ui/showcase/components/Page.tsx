import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { cn } from '../../src/lib/utils';
import { around, hrefOf, type Link } from '../lib/route';
import { useActiveSection } from '../lib/useActiveSection';

export interface SectionLink { id: string; label: string }

export const ASIDE_ITEM = 'flex items-center gap-2 text-left text-sm text-fg-muted hover:text-zinc-900 dark:hover:text-zinc-100';
const goTo = (id: string) => document.getElementById(id)?.scrollIntoView();

function OnThisPage({ sections }: { sections: SectionLink[] }) {
  const active = useActiveSection(sections.map((s) => s.id));
  return (
    <nav aria-label="On this page" className="space-y-2.5 border-b border-line pb-5">
      <p className="text-sm font-medium">On this page</p>
      {sections.map((s) => (
        <button key={s.id} type="button" onClick={() => goTo(s.id)} aria-current={s.id === active ? 'location' : undefined} className={cn(ASIDE_ITEM, s.id === active && 'font-medium text-zinc-900 dark:text-zinc-100')}>{s.label}</button>
      ))}
    </nav>
  );
}

function Neighbour({ link, next = false }: { link: Link; next?: boolean }) {
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <a href={hrefOf(link.path)} className={cn('flex items-center gap-2 text-sm text-fg-muted hover:text-zinc-900 dark:hover:text-zinc-100', next && 'ml-auto flex-row-reverse')}>
      <Icon className="size-4" aria-hidden /><span className="sr-only">{next ? 'Next: ' : 'Previous: '}</span>{link.name}
    </a>
  );
}

export function Section({ id, title, text, children }: { id: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="text-xl font-semibold tracking-tight">{title}</h2>
      {text && <p className="mt-1.5 max-w-prose text-sm text-fg-muted">{text}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

// The frame of every page but Home: its title, its body, and beside them what it holds.
export function Page({ path, group, title, summary, detail, sections = [], actions, wide = false, children }: {
  path: string; group?: string; title: string; summary: string; detail?: string; sections?: SectionLink[]; actions?: ReactNode; wide?: boolean; children: ReactNode;
}) {
  const { previous, next } = around(path);
  return (
    <div className="flex justify-center gap-10 px-4 py-8 sm:px-8">
      <article className={cn('min-w-0 flex-1', wide ? 'max-w-4xl' : 'max-w-2xl')}>
        {group && <p className="text-sm text-fg-muted">{group}</p>}
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-base text-fg-muted">{summary}</p>
        {detail && <p className="mt-2 max-w-prose text-sm text-fg-muted">{detail}</p>}
        <div className="mt-6">{children}</div>
        <nav aria-label="Previous and next page" className="mt-16 flex gap-4 border-t border-line pt-5">
          {previous && <Neighbour link={previous} />}
          {next && <Neighbour link={next} next />}
        </nav>
      </article>
      <aside className="sticky top-8 hidden w-48 shrink-0 space-y-5 self-start xl:block">
        {sections.length > 1 && <OnThisPage sections={sections} />}
        <div className="space-y-3">
          {actions}
          <button type="button" onClick={() => window.scrollTo({ top: 0 })} className={ASIDE_ITEM}><ArrowUp className="size-4" aria-hidden />Scroll to top</button>
        </div>
      </aside>
    </div>
  );
}
