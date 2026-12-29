import { useState } from 'react';
import { Segmented } from '../../src/components/ds/Segmented';
import { readStored, writeStored } from '../../src/lib/storage';
import { RUNNERS, addCommand, type Runner } from '../lib/install';
import { CopyIcon } from './Code';

const KEY = 'marginalia-ui:runner';
const stored = (): Runner => RUNNERS.find((r) => r.id === readStored(KEY))?.id ?? 'npm';

export function Command({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 py-1.5 pr-2 pl-4">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap py-1.5 text-[13px]">{text}</code>
      <CopyIcon text={text} label="Copy command" />
    </div>
  );
}

// The command that copies a component into a project, for the package manager a person uses.
export function Install({ source }: { source: string }) {
  const [runner, setRunner] = useState(stored);
  const command = addCommand(source, runner);
  if (!command) {
    return <p className="text-sm text-fg-muted">This component stays in the studio: its props are typed by the contract, which is not in the registry.</p>;
  }
  const choose = (next: Runner) => {
    writeStored(KEY, next);
    setRunner(next);
  };
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="border-b border-line p-2"><Segmented label="Package manager" value={runner} onChange={choose} options={RUNNERS} /></div>
        <Command text={command} />
      </div>
      <p className="text-sm text-fg-muted">The files land in <InlineCode>marginalia/</InlineCode> with everything they import. Import <InlineCode>marginalia/tokens.css</InlineCode> once, after Tailwind 4.</p>
    </div>
  );
}

export const InlineCode = ({ children }: { children: string }) => <code className="rounded bg-sunken px-1 py-0.5 text-[0.85em]">{children}</code>;
