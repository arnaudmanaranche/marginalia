import { RiskBadge } from '../../src/components/RiskBadge';

export default function RiskBadgeLevels() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <RiskBadge level="medium" why="Touches the order totals" />
      <RiskBadge level="high" why="The migration deletes a column" />
    </div>
  );
}
