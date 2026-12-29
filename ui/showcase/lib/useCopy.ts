import { toast } from '../../src/lib/toast';
import { useCopied } from '../../src/lib/useFlash';

// Copies a text and says so for a moment.
export function useCopy() {
  const [copied, flash] = useCopied();
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash();
    } catch {
      toast.error('Could not copy: clipboard access was denied');
    }
  };
  return [copied, copy] as const;
}
