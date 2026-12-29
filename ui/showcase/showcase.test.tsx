// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LazyMotion, domMax } from 'motion/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { BLOCKS } from './catalogue/blocks';
import { COMPONENTS } from './catalogue/components';
import { exampleOf, playgroundCode, startValues, storySource } from './lib/code';
import { registryUrl } from './lib/install';
import { markdownOf } from './lib/markdown';
import { around, LINKS, pageOf, pathOf } from './lib/route';
import { button } from './catalogue/playgrounds';

const FILES = Object.keys(import.meta.glob(['../src/components/{ds,ui}/*.tsx', '!**/*.{stories,test}.tsx']));
// Drawn by another component, never on its own.
const INNER = ['components/ds/SpanTip.tsx'];

beforeAll(() => {
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const open = (path: string) => {
  window.location.hash = `#/${path}`;
  return render(<LazyMotion features={domMax}><App /></LazyMotion>);
};

describe('the catalogue', () => {
  it('finds the story file of every block', async () => {
    for (const b of BLOCKS) expect(await storySource(b.source)).toContain('satisfies Meta');
  });
  it('documents every primitive of the design system', () => {
    const documented = COMPONENTS.map((c) => c.source);
    const missing = FILES.map((f) => f.replace('../src/', '')).filter((f) => !documented.includes(f) && !INNER.includes(f));
    expect(missing).toEqual([]);
  });
  it('shows code a project can paste', () => {
    for (const { file } of COMPONENTS.flatMap((c) => c.examples)) expect(exampleOf(file).code).not.toContain('../');
  });
  it.each(['', ...LINKS.map((l) => l.path)])('draws the page "%s"', (path) => {
    open(path);
    const name = LINKS.find((l) => l.path === path)?.name ?? 'Marginalia UI';
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(name);
  });
  it('opens every block on a story it has', () => {
    for (const b of BLOCKS) expect(Object.keys(b.stories)).toContain(b.first);
  });
  it('switches a block between its states', () => {
    open('blocks/run-plan');
    fireEvent.click(screen.getByRole('radio', { name: 'Failed' }));
    expect(screen.getByRole('radio', { name: 'Failed' }).getAttribute('aria-checked')).toBe('true');
  });
});

it('stays on a block that moves the studio elsewhere, and keeps its filter', async () => {
  open('blocks/job-list');
  fireEvent.click(screen.getByRole('radio', { name: 'Failed' }));
  await waitFor(() => expect(window.location.hash).toBe('#/blocks/job-list?filter=failed'));
  expect(screen.getByRole('radio', { name: 'Failed' }).getAttribute('aria-checked')).toBe('true');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Job list');
});

describe('a playground', () => {
  it('leaves a prop at its default out of the code', () => {
    const start = startValues(button.controls);
    expect(playgroundCode(button, start)).toBe('<Button variant="primary">Add to review</Button>');
    expect(playgroundCode(button, { ...start, variant: 'secondary', disabled: true, children: '' })).toBe('<Button disabled />');
  });
  it('escapes text that is not plain JSX', () => {
    expect(playgroundCode(button, { variant: 'secondary', size: 'md', disabled: false, children: 'a < b' })).toBe('<Button>{"a < b"}</Button>');
  });
  it('changes the component and its code', () => {
    open('components/badge');
    fireEvent.change(screen.getByRole('textbox', { name: 'children' }), { target: { value: 'Merged' } });
    expect(screen.getByText('Merged')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('radio', { name: 'Code' })[1]);
    expect(document.body.textContent).toContain('<Badge tone="success">Merged</Badge>');
  });
});

describe('routes', () => {
  it('reads the page off the hash', () => {
    expect(pathOf('#/components/button/')).toBe('components/button');
    expect(pageOf('components/button').kind).toBe('component');
    expect(pageOf('blocks/button').kind).toBe('missing');
  });
  it('knows the pages on either side', () => {
    expect(around(LINKS[0].path)).toEqual({ previous: undefined, next: LINKS[1] });
    expect(around('nowhere')).toEqual({});
  });
  it('has one page per name', () => {
    expect(new Set(LINKS.map((l) => l.path)).size).toBe(COMPONENTS.length + BLOCKS.length + 2);
  });
});

it('points an install at the address the site is read at', () => {
  expect(registryUrl('chip', 'https://ui.example.com/kit/#/components/chip')).toBe('https://ui.example.com/kit/r/chip.json');
});

it('turns a page into Markdown', () => {
  const text = markdownOf(COMPONENTS[0]);
  expect(text).toMatch(/^# Button\n\n/);
  expect(text).toContain("from '@/marginalia/components/ui/Button'");
});
