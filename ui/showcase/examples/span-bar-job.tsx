import { SpanBar } from '../../src/components/ds/SpanBar';

export default function SpanBarJob() {
  return (
    <SpanBar
      className="max-w-sm"
      total={96_000}
      spans={[
        { id: 'checkout', label: 'Check out the MR branch', state: 'done', start: 0, end: 8_000 },
        { id: 'context', label: 'Read the conversation', state: 'done', start: 8_000, end: 24_000 },
        { id: 'agent', label: 'Claude reviews the MR', state: 'running', start: 24_000, end: 78_000 },
      ]}
    />
  );
}
