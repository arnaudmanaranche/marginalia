import { Spinner } from '../../src/components/ds/Spinner';

export default function SpinnerInline() {
  return (
    <p className="flex items-center gap-2 text-sm text-fg-muted"><Spinner />Reading the diff</p>
  );
}
