import { LivePill } from '../../src/components/ds/LivePill';
import { Panel, PanelFooter, PanelHeader } from '../../src/components/ds/Panel';
import { StatusMark } from '../../src/components/ds/StatusMark';
import { Timeline, TimelineItem } from '../../src/components/ds/Timeline';

export default function PanelRun() {
  return (
    <Panel className="w-full max-w-sm text-sm" label="Run in progress">
      <PanelHeader title="Reviewing !4047" meta="feat/COL-1049" aside={<LivePill tone="run" label="Running" detail="1m 02s" />} />
      <div className="border-t border-line px-4 py-4">
        <Timeline label="Stages">
          <TimelineItem mark={<StatusMark state="done" />} walked aside="2s">Check out the MR branch</TimelineItem>
          <TimelineItem mark={<StatusMark state="running" />} walked={false} current aside="58s">Claude reviews the MR</TimelineItem>
          <TimelineItem mark={<StatusMark state="pending" />} walked={false} last>Save the report</TimelineItem>
        </Timeline>
      </div>
      <PanelFooter><span>Step 2 of 3</span><span className="tabular-nums">$0.22</span></PanelFooter>
    </Panel>
  );
}
