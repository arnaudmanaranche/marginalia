import { Skeleton } from 'skullet/react';
import { DIFF_SAMPLE } from '../lib/diffSample';
import { DiffFileView } from './DiffFileView';

// The files of the sample diff, as the pane lays them out: the real file view, nothing flagged.
export function DiffSample() {
  return (
    <div className="space-y-3">
      {DIFF_SAMPLE.map((f) => <DiffFileView key={f.path} file={f} findings={[]} threads={[]} defaultOpen focus={null} onSelectFinding={() => {}} />)}
    </div>
  );
}

// What the diff pane shows while a stop's files load: the real file view, drawn from a sample and
// measured by the browser, so its footprint is the real one and nothing jumps when the code arrives.
export function DiffLoading() {
  return <Skeleton loading id="diff" label="Loading the diff"><DiffSample /></Skeleton>;
}
