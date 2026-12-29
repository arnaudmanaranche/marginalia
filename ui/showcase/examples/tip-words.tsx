import { Tip } from '../../src/components/ds/Tip';
import { Badge } from '../../src/components/ui/Badge';

// <TipLayer /> is mounted once, at the root of the app.
export default function TipWords() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
      <Tip text="feat/COL-1049, reviewed 2h ago" className="font-mono">!4047</Tip>
      <Tip text="Reviews do not use it until you approve it." className="inline-flex"><Badge tone="warning">Draft to approve</Badge></Tip>
    </div>
  );
}
