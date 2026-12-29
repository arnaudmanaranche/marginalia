import { memo, type ComponentType, type ReactNode } from 'react';
import * as chapterRail from '../../src/components/ChapterRail.stories';
import * as fileStrip from '../../src/components/FileStrip.stories';
import * as findingProof from '../../src/components/FindingProof.stories';
import * as jobList from '../../src/components/JobList.stories';
import * as queuePanel from '../../src/components/QueuePanel.stories';
import * as reviewRisk from '../../src/components/ReviewRisk.stories';
import * as reviewRow from '../../src/components/ReviewRow.stories';
import * as runPlan from '../../src/components/RunPlan.stories';

type Props = Record<string, unknown>;
interface Story { name?: string; args?: Props; render?: (args: Props) => ReactNode }
type Decorator = (story: ComponentType) => ReactNode;
interface StoryFile { default: { component: ComponentType<Props>; args?: Props; decorators?: Decorator[] } }

export interface BlockEntry { id: string; name: string; summary: string; detail?: string; source: string; stories: StoryFile; first: string }

// A part of a studio screen, shown through its Storybook stories: the same fixtures, written once.
// `first` is the state a page opens on.
const block = (id: string, name: string, component: string, stories: unknown, first: string, summary: string, detail?: string): BlockEntry =>
  ({ id, name, summary, detail, source: `components/${component}.tsx`, stories: stories as StoryFile, first });

export const BLOCKS: BlockEntry[] = [
  block('run-plan', 'Run plan', 'RunPlan', runPlan, 'Running', 'A run, stage by stage, as it happens.', 'The stage in progress unfolds its latest actions and the tools they called.'),
  block('chapter-rail', 'Chapter rail', 'ChapterRail', chapterRail, 'Middle', 'The chapters of a review, in reading order.', 'The one being read is open; the ones to come say how many findings they hold and the worst severity.'),
  block('file-strip', 'File strip', 'FileStrip', fileStrip, 'Chapter', 'The files of a chapter, over their diff.'),
  block('finding-proof', 'Finding proof', 'FindingProof', findingProof, 'Reproduced', 'Whether a finding was reproduced, and how.'),
  block('review-risk', 'Review risk', 'ReviewRisk', reviewRisk, 'High', 'The five questions behind the risk of an MR.'),
  block('review-row', 'Review row', 'ReviewRow', reviewRow, 'List', 'A review in a list.'),
  block('job-list', 'Job list', 'JobList', jobList, 'List', 'Every job, grouped by day.', 'A row opens into a trace of its stages.'),
  block('queue-panel', 'Queue panel', 'QueuePanel', queuePanel, 'Busy', 'What the day has cost, what runs now and what comes next.'),
];

export const storyNames = (entry: BlockEntry) => [entry.first, ...Object.keys(entry.stories).filter((k) => k !== 'default' && k !== entry.first)];

export const storyLabel = (entry: BlockEntry, key: string) =>
  storyOf(entry, key).name ?? key.replace(/([a-z])([A-Z])/g, (_, a: string, b: string) => `${a} ${b.toLowerCase()}`);

const storyOf = (entry: BlockEntry, key: string) => (entry.stories as unknown as Record<string, Story>)[key];

// A story drawn the way Storybook does: the file's args under the story's own, inside its decorators. Memoized:
// a decorator gets a new component each time, which would drop what a person opened in the block.
export const BlockStory = memo(function BlockStory({ entry, story }: { entry: BlockEntry; story: string }) {
  const { component: Component, args, decorators = [] } = entry.stories.default;
  const { args: own, render } = storyOf(entry, story);
  const props = { ...args, ...own };
  const inner = render ? render(props) : <Component {...props} />;
  return decorators.reduce<ReactNode>((drawn, decorate) => decorate(() => <>{drawn}</>), inner);
});
