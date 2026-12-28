import { useState } from 'react';
import { toast } from '../lib/toast';
import { RefreshCw, Stethoscope } from 'lucide-react';
import { startDoctor, type Doctor, type DoctorFix, type DoctorWhere, type Failure } from '../lib/api';
import { duration } from '../lib/runs';
import { useNow } from '../lib/useNow';
import { timeAgo } from '../lib/utils';
import { Badge } from './ui/Badge';
import type { BadgeTone } from './ui/badgeStyles';
import { Button } from './ui/Button';
import { NoteMarkdown } from './NoteMarkdown';
import { DoctorFixPanel } from './DoctorFixPanel';
import { Spinner } from './ds/Spinner';

const WHERE: Record<DoctorWhere, { label: string; tone: BadgeTone }> = {
  bot: { label: 'Fix in Marginalia', tone: 'violet' },
  agent: { label: 'Fix in the review instructions', tone: 'violet' },
  environment: { label: 'The machine or the container', tone: 'warning' },
  gitlab: { label: 'GitLab', tone: 'warning' },
  claude: { label: 'Claude', tone: 'warning' },
  repo: { label: 'The reviewed repository', tone: 'neutral' },
};

// What the doctor made of a failed run: why it failed, the evidence, whether a re-run would do, and
// what change would keep it from happening again. Started on its own after a failure that does not
// pass by itself; asked here for any other.
export function DoctorCard({ slug, runId, doctor, failure, fix, fixSource }: { slug: string; runId: string; doctor: Doctor | null; failure: Failure | null; fix: DoctorFix | null; fixSource: { available: boolean; why?: string } }) {
  const [asking, setAsking] = useState(false);
  const now = useNow(doctor?.state === 'running');
  const ask = async () => {
    setAsking(true);
    try {
      await startDoctor(slug, runId);
    } catch (e) {
      toast.error('Could not ask the doctor', { description: (e as Error).message });
    } finally {
      setAsking(false);
    }
  };
  const askButton = (label: string) => (
    <Button size="sm" disabled={asking} onClick={ask}>
      {asking ? <Spinner className="size-3.5" /> : label === 'Ask the doctor' ? <Stethoscope className="size-3.5" /> : <RefreshCw className="size-3.5" />}{label}
    </Button>
  );

  return (
    <section aria-label="Doctor" className="rounded-xl border border-line bg-surface p-4 text-sm">
      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium"><Stethoscope className="size-4 text-fg-subtle" aria-hidden />Why it failed</h3>
      {!doctor && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-fg-muted">{failure?.transient ? 'This kind of failure passes by itself. Ask anyway if it keeps coming back.' : 'Not looked at yet. The doctor reads this run and the bot to find the cause (a few minutes, read only).'}</p>
          {askButton('Ask the doctor')}
        </div>
      )}
      {doctor?.state === 'running' && (
        <p role="status" className="flex items-center gap-2 text-fg-muted">
          <Spinner className="size-4" />Reading the run and the bot's code…{doctor.startedAt && <span className="tabular-nums text-fg-muted">{duration(now - new Date(doctor.startedAt).getTime())}</span>}
        </p>
      )}
      {doctor?.state === 'failed' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-fail">The doctor could not finish: {doctor.error}</p>
          {askButton('Try again')}
        </div>
      )}
      {doctor?.state === 'done' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {doctor.where && <Badge tone={WHERE[doctor.where].tone}>{WHERE[doctor.where].label}</Badge>}
            {doctor.confidence && <span className="text-xs text-fg-muted">{doctor.confidence} confidence</span>}
            <Badge tone={doctor.retryWillWork ? 'success' : 'danger'}>{doctor.retryWillWork ? 'A re-run should work' : 'A re-run fails the same way'}</Badge>
          </div>
          <p className="font-medium">{doctor.summary}</p>
          <NoteMarkdown className="text-fg-muted">{doctor.cause ?? ''}</NoteMarkdown>
          {doctor.evidence && doctor.evidence.length > 0 && (
            <div>
              <p className="mb-1 text-xs font-medium text-fg-muted">Evidence</p>
              <ul className="space-y-0.5 font-mono text-xs">
                {doctor.evidence.map((e, i) => <li key={i} className="break-words">{e}</li>)}
              </ul>
            </div>
          )}
          {doctor.fix?.what && (
            <div className="rounded-lg bg-sunken p-3">
              <p className="text-xs font-medium text-fg-muted">{doctor.fix.inBot ? 'The change that keeps it from happening again' : 'What to do'}</p>
              <NoteMarkdown>{doctor.fix.what}</NoteMarkdown>
              {doctor.fix.files.length > 0 && <p className="mt-1 font-mono text-xs text-fg-muted">{doctor.fix.files.join(', ')}</p>}
              {doctor.fix.inBot && <div className="mt-2 border-t border-line pt-2"><DoctorFixPanel slug={slug} runId={runId} fix={fix} source={fixSource} /></div>}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
            <span>{doctor.sameAs ? 'Same failure as an earlier run: this diagnosis is from then.' : doctor.endedAt ? `Diagnosed ${timeAgo(doctor.endedAt)}.` : ''}</span>
            {askButton('Ask again')}
          </div>
        </div>
      )}
    </section>
  );
}
