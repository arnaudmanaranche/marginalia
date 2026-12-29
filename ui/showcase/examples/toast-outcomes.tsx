import { Button } from '../../src/components/ui/Button';
import { toast } from '../../src/lib/toast';

// Sonner's <Toaster /> is mounted once, at the root of the app.
export default function ToastOutcomes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button onClick={() => toast.sent('Review of !4152 approved')}>Sent</Button>
      <Button onClick={() => toast.success('Settings saved')}>Saved</Button>
      <Button onClick={() => toast.error('Could not send the review of !4152', { description: 'The branch moved since the review: run it again.' })}>Failed</Button>
    </div>
  );
}
