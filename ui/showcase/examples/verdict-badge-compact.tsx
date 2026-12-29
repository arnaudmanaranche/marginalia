import { VerdictBadge } from '../../src/components/VerdictBadge';

export default function VerdictBadgeCompact() {
  return (
    <div className="flex items-center justify-center gap-3">
      <VerdictBadge verdict="APPROVE" compact />
      <VerdictBadge verdict="REQUEST_CHANGES" compact />
    </div>
  );
}
