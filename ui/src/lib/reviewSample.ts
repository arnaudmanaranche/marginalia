import type { Overview, ReviewItem, TourStop } from './api';

// What a review looks like, for the loading skeletons to measure (never shown as content). Typical
// lengths on purpose: a sample far from a real review makes the page jump when it arrives.
export const REVIEW_SAMPLE: ReviewItem = {
  slug: 'project/review',
  project: 'project',
  kind: 'review',
  title: 'A change title of about the usual length, said in one line and no more',
  iid: 1234,
  author: 'someone',
  webUrl: 'https://example.invalid/mr/1234',
  branch: 'type/short-branch-name',
  verdict: 'APPROVE',
  risk: 'medium',
  critical: 0,
  important: 0,
  reviewedAt: new Date(0).toISOString(),
  tracked: true,
  summary: null,
  highlights: [],
  stackId: null,
  crossLayer: [],
  stale: false,
  postable: 0,
  contract: { source: 'json', warnings: [] },
  jira: null,
};

const before = 'The page showed the description as one dense block, with no space between its paragraphs and sub-headings. The list of experts had a larger row gap than the other lists on the same page.';
const after = 'Descriptions use the body text colour, and top-level paragraphs get a small gap. The sub-headings are bold with space above them. The rows of the experts list now use the same gap as the services list, and the same change applies to the catalogue page and to the other descriptions of the page.';
export const OVERVIEW_SAMPLE: Overview = { before, after };

export const STOPS_SAMPLE: TourStop[] = ['The first group of changes, in plain words', 'The second group of changes', 'The third group', 'The last group'].map((title, i) => ({
  id: `stop-${i}`,
  title,
  summary: i === 0 ? 'What to check in this group, in a sentence or two of plain words about the change.' : null,
  files: [],
  findingIds: [],
}));
