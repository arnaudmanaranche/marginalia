import { registryName } from './registryName';

export type Runner = 'npm' | 'pnpm' | 'yarn' | 'bun';
export const RUNNERS: { id: Runner; label: string }[] = [{ id: 'npm', label: 'npm' }, { id: 'pnpm', label: 'pnpm' }, { id: 'yarn', label: 'yarn' }, { id: 'bun', label: 'bun' }];

const RUN: Record<Runner, string> = { npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx', bun: 'bunx --bun' };

const names = () => (typeof __REGISTRY__ === 'undefined' ? [] : __REGISTRY__);

// This site serves its own registry, so the address in a command is the one the page is read at.
export const registryUrl = (name: string, page = window.location.href) => decodeURI(new URL(`r/${name}.json`, page.split('#')[0]).href);

// The command that installs a component; null when it belongs to the studio (it needs its API types).
export function addCommand(source: string, runner: Runner): string | null {
  const name = registryName(source);
  return names().includes(name) ? `${RUN[runner]} shadcn@latest add ${registryUrl(name)}` : null;
}
