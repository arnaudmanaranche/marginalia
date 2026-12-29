import type { ComponentProps } from 'react';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Chip } from '../../src/components/ds/Chip';
import { Input } from '../../src/components/ds/Input';
import { LivePill } from '../../src/components/ds/LivePill';
import { StatusMark } from '../../src/components/ds/StatusMark';
import { Switch } from '../../src/components/ds/Switch';
import { VerdictBadge } from '../../src/components/VerdictBadge';
import type { Playground, Values } from './types';

// The controls only offer values the component accepts, so what they hold is its props.
const as = <C extends (props: never) => unknown>(values: Values) => values as unknown as Parameters<C>[0];

export const button: Playground = {
  tag: 'Button',
  controls: [
    { prop: 'variant', kind: 'choice', options: ['primary', 'secondary', 'ghost', 'danger'], initial: 'secondary', start: 'primary' },
    { prop: 'size', kind: 'choice', options: ['sm', 'md'], initial: 'md' },
    { prop: 'disabled', kind: 'switch', initial: false },
    { prop: 'children', kind: 'text', initial: '', start: 'Add to review' },
  ],
  render: (v) => <Button {...as<typeof Button>(v)} />,
};

export const input: Playground = {
  tag: 'Input',
  controls: [
    { prop: 'placeholder', kind: 'text', initial: '', start: 'alice, bob' },
    { prop: 'changed', kind: 'switch', initial: false },
    { prop: 'disabled', kind: 'switch', initial: false },
  ],
  render: (v) => <div className="w-full max-w-xs"><Input aria-label="Excluded authors" {...(v as ComponentProps<typeof Input>)} /></div>,
};

export const switchControl: Playground = {
  tag: 'Switch',
  controls: [
    { prop: 'checked', kind: 'switch', initial: false, start: true },
    { prop: 'disabled', kind: 'switch', initial: false },
  ],
  render: (v) => <Switch id="playground-switch" label="Play sounds" checked={v.checked === true} disabled={v.disabled === true} onChange={() => {}} />,
};

export const badge: Playground = {
  tag: 'Badge',
  controls: [
    { prop: 'tone', kind: 'choice', options: ['neutral', 'info', 'success', 'warning', 'danger', 'violet'], initial: 'neutral', start: 'success' },
    { prop: 'children', kind: 'text', initial: '', start: 'Posted' },
  ],
  render: (v) => <Badge {...as<typeof Badge>(v)} />,
};

export const verdict: Playground = {
  tag: 'VerdictBadge',
  controls: [
    { prop: 'verdict', kind: 'choice', options: ['APPROVE', 'REQUEST_CHANGES'], initial: '', start: 'APPROVE' },
    { prop: 'compact', kind: 'switch', initial: false },
  ],
  render: (v) => <VerdictBadge {...as<typeof VerdictBadge>(v)} />,
};

export const chip: Playground = {
  tag: 'Chip',
  controls: [
    { prop: 'mono', kind: 'switch', initial: false, start: true },
    { prop: 'children', kind: 'text', initial: '', start: 'feat/COL-1049' },
  ],
  render: (v) => <Chip {...as<typeof Chip>(v)} />,
};

export const livePill: Playground = {
  tag: 'LivePill',
  controls: [
    { prop: 'tone', kind: 'choice', options: ['run', 'ok', 'warn', 'fail', 'idle'], initial: '', start: 'run' },
    { prop: 'label', kind: 'text', initial: '', start: 'Running' },
    { prop: 'detail', kind: 'text', initial: '', start: '2m 19s' },
  ],
  // An emptied field is a pill without a measure, not one with a gap.
  render: ({ detail, ...v }) => <LivePill {...as<typeof LivePill>({ ...v, ...(detail ? { detail } : {}) })} />,
};

export const statusMark: Playground = {
  tag: 'StatusMark',
  controls: [{ prop: 'state', kind: 'choice', options: ['done', 'running', 'pending', 'failed', 'skipped', 'current'], initial: '', start: 'running' }],
  render: (v) => <StatusMark {...as<typeof StatusMark>(v)} />,
};
