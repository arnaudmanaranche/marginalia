import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toaster } from 'sonner';
import { toast } from '../lib/toast';

const ERROR = 'Comments published, but the approval failed: GitLab API /projects/platform%2Fwebapp/merge_requests/4152/approve -> 409: {"message":"SHA does not match HEAD of source branch: 5940c243bd89c37c35b1c2a104828d973840dc0b"}';

function Fire({ label, run }: { label: string; run: () => void }) {
  return <button type="button" onClick={run} className="rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm">{label}</button>;
}

// Where a toast shows what happened to an action of mine (lib/toast.ts).
function Toasts() {
  return (
    <>
      <Toaster position="bottom-right" />
      <div className="flex flex-wrap gap-2">
        <Fire label="Failure with retry" run={() => toast.error('Could not send the review of !4152', { description: ERROR, duration: Infinity, closeButton: true, action: { label: 'Approve again', onClick: () => {} } })} />
        <Fire label="Failure" run={() => toast.error('Studio API unreachable', { description: 'connect ECONNREFUSED 127.0.0.1:3000', duration: Infinity })} />
        <Fire label="Sent" run={() => toast.sent('Review of !4152 approved', { action: { label: 'Open', onClick: () => {} } })} />
        <Fire label="Sending" run={() => toast.loading('Sending the review of !4152…')} />
      </div>
    </>
  );
}

const meta = { title: 'Scholia/Toasts', component: Toasts, tags: ['!autodocs'] } satisfies Meta<typeof Toasts>;
export default meta;
export const Showcase: StoryObj<typeof meta> = {
  play: async () => { toast.error('Could not send the review of !4152', { description: ERROR, duration: Infinity, closeButton: true, action: { label: 'Approve again', onClick: () => {} } }); },
};
