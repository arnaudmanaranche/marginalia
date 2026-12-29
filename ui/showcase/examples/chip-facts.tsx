import { Chip } from '../../src/components/ds/Chip';

export default function ChipFacts() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <Chip>Checkout and payment</Chip>
      <Chip>Session refresh</Chip>
      <Chip mono title="Source branch">feat/COL-1049</Chip>
      <Chip mono>COL-1049</Chip>
    </div>
  );
}
