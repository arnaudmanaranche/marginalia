import { SpanBar } from '../../src/components/ds/SpanBar';

export default function SpanBarFailed() {
  return (
    <SpanBar
      className="max-w-sm"
      height="h-2"
      total={60_000}
      spans={[
        { id: 'checkout', label: 'Check out the MR branch', state: 'done', start: 0, end: 18_000 },
        { id: 'agent', label: 'Claude reviews the MR', state: 'failed', start: 18_000, end: 60_000 },
      ]}
    />
  );
}
