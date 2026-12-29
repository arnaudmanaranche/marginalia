import { ACTIVITY_ROUTE, INBOX_ROUTE, QUEUE_ROUTE, SETTINGS_ROUTE, contextRoute } from './hashRoute';

// The screens the command palette goes to besides reviews: every one of them, so none is reachable
// only from a link deep in another. `route` null is Home. `keywords` are what a person may type.
export interface PalettePage { label: string; hint: string; route: string | null; keywords: string[] }

export function palettePages(projects: { key: string }[]): PalettePage[] {
  return [
    { label: 'Home', hint: 'What needs you', route: null, keywords: ['home', 'briefing', 'needs you'] },
    { label: 'Activity', hint: 'Past jobs', route: ACTIVITY_ROUTE, keywords: ['activity', 'jobs', 'runs', 'history', 'failed'] },
    { label: 'Queue', hint: 'Jobs running and waiting, and the budget', route: QUEUE_ROUTE, keywords: ['queue', 'tasks', 'workers', 'poll', 'budget'] },
    { label: 'Inbox', hint: 'Comments to decide', route: INBOX_ROUTE, keywords: ['inbox', 'approvals', 'proposals', 'comments'] },
    { label: 'Settings', hint: 'Budget, checks, projects', route: SETTINGS_ROUTE, keywords: ['settings', 'budget', 'poll', 'projects', 'preferences'] },
    ...projects.map((p) => ({
      label: `${p.key} context`,
      hint: 'Critical paths, glossary and stack',
      route: contextRoute(p.key),
      keywords: ['project', 'context', 'critical paths', 'glossary', 'stack', p.key],
    })),
  ];
}
