import { useState } from 'react';
import { Elapsed } from '../../src/components/ds/Elapsed';

export default function ElapsedClock() {
  const [from] = useState(() => new Date(Date.now() - 62_000).toISOString());
  return (
    <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-2 text-sm">
      <dt className="text-fg-muted">Counting</dt>
      <dd><Elapsed from={from} /></dd>
      <dt className="text-fg-muted">Ended</dt>
      <dd><Elapsed from="2026-11-05T10:00:00Z" to="2026-11-05T10:04:36Z" /></dd>
    </dl>
  );
}
