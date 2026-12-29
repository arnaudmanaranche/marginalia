import type { ReactNode } from 'react';
import { Colors, RadiiAndSpacing, Typography } from '../../src/stories/Foundations.stories';
import { hrefOf, LINKS } from '../lib/route';
import { InlineCode } from './Install';
import { Page, Section } from './Page';

// The Foundations stories take no args: Storybook and this page draw the same swatches.
const drawn = (story: unknown) => (story as { render: () => ReactNode }).render();

const linkClass = 'font-medium text-zinc-900 underline underline-offset-4 dark:text-zinc-100';

export function Introduction() {
  const blocks = LINKS.filter((l) => l.group === 'Blocks');
  return (
    <Page path="introduction" title="Introduction" summary="What Marginalia UI is and how to use a component." sections={[{ id: 'install', label: 'Install a component' }, { id: 'blocks', label: 'Blocks' }]}>
      <div className="max-w-prose space-y-4 text-sm leading-6 text-fg-muted">
        <p>Marginalia UI shows the components of the Marginalia studio, the app where a person reads a review and decides what to say. Nothing here is a copy: each preview runs the studio’s own code, with its <a className={linkClass} href={hrefOf('foundations')}>colors and type</a>.</p>
        <p>A component page has a live preview with its code, and often a playground to change its props. Press <InlineCode>⌘K</InlineCode> or <InlineCode>Ctrl K</InlineCode> to find a page.</p>
      </div>
      <Section id="install" title="Install a component">
        <div className="max-w-prose space-y-4 text-sm leading-6 text-fg-muted">
          <p>This site is also a shadcn registry. The command on a component’s page copies its files into your project, for you to keep and change. It needs React 19 and Tailwind 4.</p>
          <p>Dark mode follows <InlineCode>data-theme="dark"</InlineCode> on the root element, not the system setting.</p>
        </div>
      </Section>
      <Section id="blocks" title="Blocks" text="Parts of the studio’s screens, built from the components. They read the bot’s data, so they are shown here and not installed.">
        <ul className="grid gap-3 sm:grid-cols-2">
          {blocks.map((b) => (
            <li key={b.path}>
              <a href={hrefOf(b.path)} className="block h-full rounded-xl border border-line bg-surface p-4 transition-shadow hover:shadow-sm">
                <span className="text-sm font-medium">{b.name}</span>
                <span className="mt-1 block text-sm text-fg-muted">{b.summary}</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}

export function Foundations() {
  return (
    <Page path="foundations" title="Foundations" summary="Colors, type, radii and spacing." sections={[{ id: 'colors', label: 'Colors' }, { id: 'type', label: 'Type' }, { id: 'shape', label: 'Radii and spacing' }]}>
      <Section id="colors" title="Colors">{drawn(Colors)}</Section>
      <Section id="type" title="Type">{drawn(Typography)}</Section>
      <Section id="shape" title="Radii and spacing">{drawn(RadiiAndSpacing)}</Section>
    </Page>
  );
}

export function Missing() {
  return (
    <div className="px-8 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">No page here</h1>
      <p className="mt-2 text-sm text-fg-muted">The component may have been renamed. <a href={hrefOf('')} className={linkClass}>See them all</a></p>
    </div>
  );
}
