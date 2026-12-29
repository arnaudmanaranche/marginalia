import { useId, useState } from 'react';
import { Input } from '../../src/components/ds/Input';
import { Segmented } from '../../src/components/ds/Segmented';
import { Switch } from '../../src/components/ds/Switch';
import type { Control, ControlValue, Playground } from '../catalogue/types';
import { playgroundCode, startValues } from '../lib/code';
import { Preview } from './Preview';

function Field({ control, value, onChange, id }: { control: Control; value: ControlValue; onChange: (v: ControlValue) => void; id: string }) {
  if (control.kind === 'switch') return <Switch id={id} label={control.prop} checked={value === true} onChange={onChange} />;
  if (control.kind === 'text') return <div className="w-48"><Input id={id} aria-label={control.prop} value={String(value)} onChange={(e) => onChange(e.target.value)} /></div>;
  return <Segmented label={control.prop} value={String(value)} onChange={onChange} options={control.options.map((o) => ({ id: o, label: o }))} />;
}

// A component with its props to change; the Code tab follows.
export function PlaygroundPanel({ playground, name }: { playground: Playground; name: string }) {
  const id = useId();
  const [values, setValues] = useState(() => startValues(playground.controls));
  return (
    <div className="space-y-2">
      <Preview label={`${name} playground`} code={playgroundCode(playground, values)}>{playground.render(values)}</Preview>
      <ul aria-label="Props" className="divide-y divide-line rounded-xl border border-line bg-surface">
        {playground.controls.map((c) => (
          <li key={c.prop} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2">
            <span className="font-mono text-[13px]">{c.prop}</span>
            <Field id={`${id}-${c.prop}`} control={c} value={values[c.prop]} onChange={(v) => setValues((all) => ({ ...all, [c.prop]: v }))} />
          </li>
        ))}
      </ul>
    </div>
  );
}
