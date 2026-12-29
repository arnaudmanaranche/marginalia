import { useContext, useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { LinkContext, repoUrl } from '../lib/links';
import { sourceLabels } from '../lib/sourceLabels';
import { ticketPage } from '../lib/tickets';
import type { ContextCriticalPath, ContextItem, ContextSource, ContextTerm, ProjectContext } from '../lib/contextApi';
import { scrollBehavior } from '../lib/motion';
import { useFlash } from '../lib/useFlash';
import { Button } from './ui/Button';

// A project's context, read top to bottom: what it is, what breaks the most, its words, how it is
// built and what it does. Each item is one row; opening it shows the code and the sources it was
// learned from, so a person can check it.

function Sources({ sources }: { sources: ContextSource[] }) {
  const ctx = useContext(LinkContext);
  // A ticket opens on the tracker when one is set, a file in the repository at the commit learned; a URL is a link already.
  const href = (s: ContextSource) => (/^https?:\/\//.test(s.ref) ? s.ref : s.kind === 'ticket' ? ticketPage(ctx.tickets ?? null, s.ref) : s.kind === 'file' ? repoUrl(ctx, s.ref, true) : null);
  const labels = sourceLabels(sources);
  return (
    <p className="mt-1 text-xs text-fg-muted [overflow-wrap:anywhere]">
      Sources: {' '}
      {sources.map((s, i) => (
        <span key={`${s.kind}:${s.ref}`}>
          {i > 0 && ', '}
          {href(s)
            ? <a href={href(s)!} target="_blank" rel="noreferrer" title={s.ref} className="underline decoration-line-strong underline-offset-2 hover:text-fg">{s.kind === 'ticket' || s.kind === 'file' ? <code className="font-mono">{s.ref}</code> : labels[i]}</a>
            : <span><span className="sr-only">{s.kind}: </span><code className="font-mono">{s.ref}</code></span>}
        </span>
      ))}
    </p>
  );
}

// Paths and test files are code, opening in the repository at the commit learned; known weak spots are words (`plain`).
function Where({ label, items, plain = false }: { label: string; items?: string[]; plain?: boolean }) {
  const ctx = useContext(LinkContext);
  if (!items?.length) return null;
  const code = (w: string) => {
    const url = repoUrl(ctx, w);
    const text = <code className="font-mono">{w}</code>;
    return url ? <a href={url} target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-fg">{text}</a> : text;
  };
  return <p className="mt-1 text-xs text-fg-muted [overflow-wrap:anywhere]">{label}: {plain ? items.join('; ') : items.map((w, i) => <span key={w}>{i > 0 && ', '}{code(w)}</span>)}</p>;
}

// How many items a section shows before "Show more".
const SHOWN = 5;

// `focus`: the index of an item a link pointed at, which must be on screen even past the cap.
function Section({ id, title, tip, children, focus = -1, ordered = false }: { ordered?: boolean; id: string; title: string; tip?: string; children: React.ReactNode[]; focus?: number }) {
  const [more, setMore] = useState(false);
  const all = more || focus >= SHOWN;
  // Only the critical paths are ranked.
  const List = ordered ? 'ol' : 'ul';
  return (
    <section aria-labelledby={id} className="mt-8">
      <h2 id={id} data-tip={tip} className="w-fit text-base font-medium">{title}</h2>
      <List className="mt-2 divide-y divide-line">{all ? children : children.slice(0, SHOWN)}</List>
      {!all && children.length > SHOWN && <Button size="sm" variant="ghost" onClick={() => setMore(true)}>Show more</Button>}
    </section>
  );
}

// One item: the whole first line opens it.
function Row({ summary, children }: { summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="touch-target flex cursor-pointer list-none items-start gap-2 py-3 text-sm [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="mt-0.5 size-4 shrink-0 text-fg-muted transition-transform group-open:rotate-90 motion-reduce:transition-none" />
        <span className="min-w-0">{summary}</span>
      </summary>
      <div className="pb-3 pl-6">{children}</div>
    </details>
  );
}

// The path a link pointed at comes into view, opened, and glows for a moment, as a changed row does on Home.
function Path({ path, focused }: { path: ContextCriticalPath; focused: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const [glow, flashGlow] = useFlash(1500);
  useEffect(() => {
    if (!focused) return;
    const row = ref.current?.querySelector('details');
    if (row) row.open = true;
    ref.current?.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
    flashGlow();
  }, [focused, flashGlow]);
  return (
    <li ref={ref} aria-current={focused ? 'location' : undefined} className={cn('transition-colors motion-reduce:transition-none', glow ? 'bg-run/20 duration-150' : 'duration-1000')}>
      <Row summary={<><span className="font-medium">{path.name}</span>: {path.summary}</>}>
        <Where label="Code" items={path.where} />
        <Where label="Weak spots" items={path.fragile} plain />
        <Where label="Tests" items={path.tests} />
        <Sources sources={path.sources} />
      </Row>
    </li>
  );
}

function Term({ term }: { term: ContextTerm }) {
  return (
    <li>
      <Row summary={<><span className="font-medium">{term.name}</span>: {term.summary}</>}>
        {term.codeNames?.length ? <Where label="In code" items={term.codeNames} plain /> : null}
        <Where label="Avoid" items={term.avoid} plain />
        <Sources sources={term.sources} />
      </Row>
    </li>
  );
}

function Item({ item }: { item: ContextItem }) {
  return (
    <li>
      <Row summary={<><span className="font-medium">{item.name}</span>: {item.summary}</>}>
        <Where label="Code" items={item.where} />
        <Sources sources={item.sources} />
      </Row>
    </li>
  );
}

const PURPOSE = { setup: 'Set up', run: 'Run', test: 'Test' } as const;

// The commands a verification may run: all shown plainly, since approving the context approves them.
function Recipe({ recipe }: { recipe: NonNullable<ProjectContext['verification']> }) {
  return (
    <section aria-labelledby="ctx-verification" className="mt-8">
      <h2 id="ctx-verification" data-tip="Used to reproduce findings. Approving the draft approves these commands." className="w-fit text-base font-medium">Commands</h2>
      <ul className="mt-2 divide-y divide-line">
        {recipe.steps.map((s) => (
          <li key={`${s.purpose}:${s.run}`} className="py-3">
            <p className="text-sm"><span className="font-medium">{PURPOSE[s.purpose]}</span>: {s.summary}</p>
            <p className="mt-1"><code className="font-mono text-xs [overflow-wrap:anywhere]">{s.run}</code></p>
            <Sources sources={s.sources} />
          </li>
        ))}
      </ul>
      <p className="mt-1 text-sm text-fg-muted">
        {recipe.hosts?.length ? <>Network access: {recipe.hosts.map((h, i) => <span key={h}>{i > 0 && ', '}<code className="font-mono">{h}</code></span>)}.</> : 'No network access.'}
        {recipe.notes ? <> {recipe.notes}</> : null}
      </p>
    </section>
  );
}

export function ContextSections({ context, focusPath = null }: { context: ProjectContext; focusPath?: string | null }) {
  const paths = context.criticalPaths.toSorted((a, b) => a.rank - b.rank);
  return (
    <>
      <p className="mt-6 text-base leading-7">{context.summary}</p>
      <Section ordered id="ctx-paths" title="Critical paths" tip="Most important first." focus={paths.findIndex((p) => p.name === focusPath)}>
        {paths.map((p) => <Path key={p.name} path={p} focused={p.name === focusPath} />)}
      </Section>
      <Section id="ctx-glossary" title="Glossary">{context.glossary.map((t) => <Term key={t.name} term={t} />)}</Section>
      <Section id="ctx-features" title="Features">{context.features.map((f) => <Item key={f.name} item={f} />)}</Section>
      <Section id="ctx-stack" title="Stack">{context.stack.map((s) => <Item key={s.name} item={s} />)}</Section>
      {context.verification && <Recipe recipe={context.verification} />}
    </>
  );
}
