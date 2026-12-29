import { Badge } from '../../src/components/ui/Badge';

export default function BadgeTones() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>In pending review</Badge>
      <Badge tone="info">New</Badge>
      <Badge tone="success">Approve</Badge>
      <Badge tone="warning">Important</Badge>
      <Badge tone="danger">Request changes</Badge>
      <Badge tone="violet">Triage</Badge>
    </div>
  );
}
