import { StatusMark } from '../../src/components/ds/StatusMark';

export default function StatusMarkSizes() {
  return (
    <div className="flex items-center justify-center gap-4">
      <StatusMark state="running" size={14} />
      <StatusMark state="running" />
      <StatusMark state="running" size={24} />
    </div>
  );
}
