import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../src/lib/utils';
import { BLOCKS, BlockStory } from '../catalogue/blocks';
import { exampleOf } from '../lib/code';
import { registryUrl } from '../lib/install';
import { hrefOf, LINKS } from '../lib/route';
import { Command } from './Install';
import { keepOnPage } from './Preview';

const PRIMARY_LINK = 'touch-target inline-flex items-center rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover';
const SECONDARY_LINK = 'touch-target inline-flex items-center rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm hover:bg-sunken';

// What Home shows, in reading order: a page, one of its examples (or a block's story) and its size.
type TileSpec = { path: string; example?: string; story?: string; size?: string };
const TILES: TileSpec[] = [
  { path: 'components/status-mark', example: 'status-mark-states' },
  { path: 'components/panel', example: 'panel-run', size: 'sm:col-span-2 xl:row-span-2' },
  { path: 'components/live-pill', example: 'live-pill-states' },
  { path: 'components/switch', example: 'switch-setting' },
  { path: 'components/badge', example: 'badge-tones' },
  { path: 'components/input', example: 'input-states' },
  { path: 'blocks/chapter-rail', story: 'Middle', size: 'sm:col-span-2 xl:row-span-2' },
  { path: 'components/segmented', example: 'segmented-filter' },
  { path: 'components/severity', example: 'severity-levels' },
  { path: 'components/tooltip', example: 'tooltip-icons' },
  { path: 'components/span-bar', example: 'span-bar-job' },
  { path: 'components/code-block', example: 'code-block-diff', size: 'sm:col-span-2' },
  { path: 'components/toast', example: 'toast-outcomes' },
  { path: 'components/chip', example: 'chip-facts' },
  { path: 'components/tip', example: 'tip-words' },
  { path: 'components/verdict-badge', example: 'verdict-badge-list' },
  { path: 'components/tool-chip', example: 'tool-chip-list' },
  { path: 'blocks/queue-panel', story: 'Busy', size: 'sm:col-span-2 xl:col-span-4' },
];

function Tile({ path, size, children }: { path: string; size?: string; children: ReactNode }) {
  const link = LINKS.find((l) => l.path === path)!;
  return (
    <li className={cn('flex min-w-0 flex-col rounded-xl border border-line bg-surface', size)}>
      <div onClickCapture={keepOnPage} className="flex min-h-44 min-w-0 flex-1 items-center justify-center overflow-hidden p-5">{children}</div>
      <a href={hrefOf(path)} className="group flex items-center justify-between rounded-b-xl px-4 py-2.5 text-xs text-fg-muted hover:text-zinc-900 dark:hover:text-zinc-100">
        {link.name}<ArrowUpRight className="size-3.5 text-fg-subtle" aria-hidden />
      </a>
    </li>
  );
}

function Shown({ path, example, story }: TileSpec) {
  if (example) {
    const { Demo } = exampleOf(example);
    return <Demo />;
  }
  const entry = BLOCKS.find((b) => path === `blocks/${b.id}`)!;
  return <div className="flex w-full min-w-0 justify-center [&>*]:min-w-0 [&>*]:max-w-full"><BlockStory entry={entry} story={story!} /></div>;
}

export function Home() {
  return (
    <div className="p-2 sm:p-3">
      <ul className="grid grid-flow-dense grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <li className="flex min-w-0 flex-col items-center justify-center gap-5 rounded-xl border border-line bg-surface px-5 py-10 text-center sm:col-span-2">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Marginalia UI</h1>
            <p className="mt-2 text-base text-balance text-fg-muted">The components of the Marginalia studio, running live.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <a href={hrefOf('introduction')} className={PRIMARY_LINK}>Get started</a>
            <a href={hrefOf('components/button')} className={SECONDARY_LINK}>See the components</a>
          </div>
          <div className="w-full max-w-lg rounded-lg border border-line bg-canvas text-left"><Command text={`npx shadcn@latest add ${registryUrl('button')}`} /></div>
        </li>
        <Tile path="components/button" size="sm:col-span-2"><Shown path="components/button" example="button-variants" /></Tile>
        {TILES.map((t) => <Tile key={t.path} path={t.path} size={t.size}><Shown {...t} /></Tile>)}
      </ul>
    </div>
  );
}
