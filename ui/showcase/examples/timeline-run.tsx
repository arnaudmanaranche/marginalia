import { StatusMark } from '../../src/components/ds/StatusMark';
import { Timeline, TimelineItem } from '../../src/components/ds/Timeline';

export default function TimelineRun() {
  return (
    <div className="w-full max-w-xs text-sm">
      <Timeline label="Stages of the run">
        <TimelineItem mark={<StatusMark state="done" />} walked aside="2s">Check out the MR branch</TimelineItem>
        <TimelineItem mark={<StatusMark state="running" />} walked={false} current aside="58s">Claude reviews the MR</TimelineItem>
        <TimelineItem mark={<StatusMark state="pending" />} walked={false} last>Save the report</TimelineItem>
      </Timeline>
    </div>
  );
}
