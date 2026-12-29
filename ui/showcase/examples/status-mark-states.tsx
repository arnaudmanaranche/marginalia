import { StatusMark } from '../../src/components/ds/StatusMark';

const STATES = ['done', 'running', 'pending', 'failed', 'skipped', 'current'] as const;

export default function StatusMarkStates() {
  return (
    <ul className="grid grid-cols-3 gap-x-5 gap-y-4 text-sm">
      {STATES.map((state) => (
        <li key={state} className="flex items-center gap-2"><StatusMark state={state} />{state}</li>
      ))}
    </ul>
  );
}
