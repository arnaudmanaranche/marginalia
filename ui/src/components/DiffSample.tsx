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
