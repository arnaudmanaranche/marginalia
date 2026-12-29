import { ToolChip, ToolChips } from '../../src/components/ds/ToolChip';

export default function ToolChipList() {
  return (
    <div className="flex flex-col items-center gap-3">
      <ToolChip name="jira.search" />
      <ToolChips names={['read', 'git', 'grep', 'notion.fetch', 'slack.read_thread']} />
    </div>
  );
}
