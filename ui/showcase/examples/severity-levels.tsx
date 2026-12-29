import { SeverityBadge, SeverityDot } from '../../src/components/ds/Severity';

const LEVELS = ['critical', 'important', 'suggestion', 'info'] as const;

export default function SeverityLevels() {
  return (
    <ul className="flex flex-col gap-2.5">
      {LEVELS.map((level) => (
        <li key={level} className="flex items-center gap-4">
          <SeverityDot level={level} />
          <SeverityBadge level={level} />
        </li>
      ))}
    </ul>
  );
}
