import { useState } from 'react';
import { Switch } from '../../src/components/ds/Switch';

export default function SwitchSetting() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex w-full max-w-xs flex-col gap-4 text-sm">
      <label htmlFor="switch-sounds" className="flex items-center justify-between gap-3">
        Play sounds
        <Switch id="switch-sounds" label="Play sounds" checked={on} onChange={setOn} />
      </label>
      <label htmlFor="switch-diff" className="flex items-center justify-between gap-3">
        Read the full diff
        <Switch id="switch-diff" label="Read the full diff" checked={false} onChange={() => {}} disabled />
      </label>
    </div>
  );
}
