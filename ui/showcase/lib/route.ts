import { useSyncExternalStore } from 'react';
import { BLOCKS, type BlockEntry } from '../catalogue/blocks';
import { COMPONENTS } from '../catalogue/components';
import type { ComponentEntry } from '../catalogue/types';

// The site's pages, on the hash so a build works from any static host.
export type Page =
  | { kind: 'home' | 'introduction' | 'foundations' | 'missing' }
  | { kind: 'component'; entry: ComponentEntry }
  | { kind: 'block'; entry: BlockEntry };

export interface Link { path: string; name: string; group: 'Start' | 'Components' | 'Blocks'; summary: string }

export const LINKS: Link[] = [
  { path: 'introduction', name: 'Introduction', group: 'Start', summary: 'What this site is and how to use a component.' },
  { path: 'foundations', name: 'Foundations', group: 'Start', summary: 'Colors, type, radii and spacing.' },
  ...COMPONENTS.map((c): Link => ({ path: `components/${c.id}`, name: c.name, group: 'Components', summary: c.summary })),
  ...BLOCKS.map((b): Link => ({ path: `blocks/${b.id}`, name: b.name, group: 'Blocks', summary: b.summary })),
];

export const hrefOf = (path: string) => `#/${path}`;
export const pathOf = (hash: string) => hash.replace(/^#\/?/, '').replace(/\?.*$/, '').replace(/\/$/, '');

export function pageOf(path: string): Page {
  if (path === '') return { kind: 'home' };
  if (path === 'introduction' || path === 'foundations') return { kind: path };
  const [group, id] = path.split('/');
  const component = group === 'components' && COMPONENTS.find((c) => c.id === id);
  if (component) return { kind: 'component', entry: component };
  const block = group === 'blocks' && BLOCKS.find((b) => b.id === id);
  if (block) return { kind: 'block', entry: block };
  return { kind: 'missing' };
}

// The pages before and after one, in the sidebar's order.
export function around(path: string): { previous?: Link; next?: Link } {
  const i = LINKS.findIndex((l) => l.path === path);
  return i < 0 ? {} : { previous: LINKS[i - 1], next: LINKS[i + 1] };
}

// A block can move the studio to one of its own screens (a row opens its review, the job list keeps its
// filter in the address). Those are no pages here: the site stays where it is, and only the query,
// which the block reads back, goes into the address. An unknown address opened directly is still missing.
let here: string | null = null;
const current = () => {
  const path = pathOf(window.location.hash);
  if (here === null || pageOf(path).kind !== 'missing') here = path;
  return here;
};
const subscribe = (notify: () => void) => {
  const onHash = () => {
    const { hash } = window.location;
    const page = current();
    if (pathOf(hash) !== page) window.history.replaceState(null, '', `${hrefOf(page)}${hash.match(/\?.*$/)?.[0] ?? ''}`);
    notify();
  };
  window.addEventListener('hashchange', onHash);
  return () => window.removeEventListener('hashchange', onHash);
};
export const usePath = () => useSyncExternalStore(subscribe, current);
