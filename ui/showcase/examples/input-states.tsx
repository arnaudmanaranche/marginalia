import { Input } from '../../src/components/ds/Input';

export default function InputStates() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Input aria-label="Excluded authors" placeholder="alice, bob" />
      <Input aria-label="Poll every (minutes)" defaultValue="5" />
      <Input aria-label="Target branches" defaultValue="develop, main" changed />
    </div>
  );
}
