import { ChevronRight, ExternalLink } from 'lucide-react';
import { contextRoute, hrefOf } from '../lib/hashRoute';
import { SettingGroup } from './SettingRow';

type Project = { key: string; kind: 'back' | 'front' | null; gitlabProjectId: string; url: string | null };

// The watched projects, read only: each row opens its context. Adding one is the config file's job.
export function ProjectsSettings({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <SettingGroup title="Projects" tip="Add or change projects in config.json.">
      {projects.map((p) => (
        <div key={p.key} className="flex items-center gap-3 text-sm">
          <a href={hrefOf(contextRoute(p.key))} title={p.gitlabProjectId} className="touch-target flex min-w-0 flex-1 items-center justify-between gap-3 py-3 font-medium hover:underline">
            <span className="truncate">{p.key}</span>
            <ChevronRight className="size-4 shrink-0 text-fg-muted" aria-hidden />
          </a>
          {p.url && <a href={p.url} target="_blank" rel="noreferrer" aria-label={`Open ${p.key} in GitLab`} data-tip="Open in GitLab" className="touch-target inline-flex items-center justify-center text-fg-muted hover:text-fg"><ExternalLink className="size-4" aria-hidden /></a>}
        </div>
      ))}
    </SettingGroup>
  );
}
