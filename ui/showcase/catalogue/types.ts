import type { ReactNode } from 'react';

export type ControlValue = string | boolean;
export type Values = Record<string, ControlValue>;

// One prop a person can change in a playground. `initial` is the component's own default, so the code
// leaves it out; `start` opens the playground on another value.
export type Control =
  | { prop: string; kind: 'choice'; options: string[]; initial: string; start?: string }
  | { prop: string; kind: 'switch'; initial: boolean; start?: boolean }
  | { prop: string; kind: 'text'; initial: string; start?: string };

export interface Playground { tag: string; controls: Control[]; render: (values: Values) => ReactNode }

// An example is a file of `showcase/examples`: what is shown is what its Code tab prints.
export interface Example { file: string; title?: string; text?: string }

export interface ComponentEntry {
  id: string;
  name: string;
  summary: string;
  detail?: string;
  /** The component's file, under ui/src. */
  source: string;
  /** The first one is the preview at the top of the page. */
  examples: [Example, ...Example[]];
  playground?: Playground;
}
