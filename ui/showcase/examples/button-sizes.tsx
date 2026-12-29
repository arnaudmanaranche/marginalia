import { Button } from '../../src/components/ui/Button';

export default function ButtonSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button size="md">Medium</Button>
      <Button size="sm">Small</Button>
    </div>
  );
}
