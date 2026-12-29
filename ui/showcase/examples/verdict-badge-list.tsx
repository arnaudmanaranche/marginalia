import { VerdictBadge } from '../../src/components/VerdictBadge';

export default function VerdictBadgeList() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <VerdictBadge verdict="APPROVE" />
      <VerdictBadge verdict="REQUEST_CHANGES" />
    </div>
  );
}
