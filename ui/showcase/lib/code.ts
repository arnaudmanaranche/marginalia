import type { ComponentType } from 'react';
import type { Control, Playground, Values } from '../catalogue/types';

// The examples, each as the component it exports and as the text of its file.
const MODULES = import.meta.glob<{ default: ComponentType }>('../examples/*.tsx', { eager: true });
const SOURCES = import.meta.glob<string>('../examples/*.tsx', { eager: true, query: '?raw', import: 'default' });
// Only the stories behind a block (catalogue/blocks.tsx).
const STORIES = import.meta.glob<string>('../../src/components/{RunPlan,ChapterRail,FileStrip,FindingProof,ReviewRisk,ReviewRow,JobList,QueuePanel}.stories.tsx', { query: '?raw', import: 'default' });

// Where the registry puts the files in a project (registry.mjs).
export const asInstalled = (code: string) => code.replaceAll('../../src/', '@/marginalia/').trimEnd();

export function exampleOf(file: string): { Demo: ComponentType; code: string } {
  const path = `../examples/${file}.tsx`;
  if (!MODULES[path]) throw new Error(`No example named ${file}`);
  return { Demo: MODULES[path].default, code: asInstalled(SOURCES[path]) };
}

export const storySource = (source: string) => STORIES[`../../src/${source.replace(/\.tsx$/, '.stories.tsx')}`]();

export const startValues = (controls: Control[]): Values => Object.fromEntries(controls.map((c) => [c.prop, c.start ?? c.initial]));

const inJsx = (text: string) => (/[<>{}]/.test(text) ? `{${JSON.stringify(text)}}` : text);
const attribute = (prop: string, value: string | boolean) => {
  if (value === true) return prop;
  if (value === false) return `${prop}={false}`;
  return /["\\]/.test(value) ? `${prop}={${JSON.stringify(value)}}` : `${prop}="${value}"`;
};

// The JSX of a playground as it stands; a prop left at its default is left out.
export function playgroundCode({ tag, controls }: Playground, values: Values): string {
  const attributes = controls.filter((c) => c.prop !== 'children' && values[c.prop] !== c.initial).map((c) => attribute(c.prop, values[c.prop]));
  const open = [tag, ...attributes].join(' ');
  const children = values.children;
  return typeof children === 'string' && children ? `<${open}>${inJsx(children)}</${tag}>` : `<${open} />`;
}
