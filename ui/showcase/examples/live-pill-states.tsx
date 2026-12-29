import { LivePill } from '../../src/components/ds/LivePill';

export default function LivePillStates() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <LivePill tone="run" label="Running" detail="2m 19s" />
      <LivePill tone="ok" label="Done" detail="36s" />
      <LivePill tone="fail" label="Failed" />
      <LivePill tone="warn" label="Retrying" />
      <LivePill tone="idle" label="Waiting" />
    </div>
  );
}
