import { Archive } from 'lucide-react';
import { useArchiveOrphans, useOrphans, type OrphanRun } from '../lib/cleanupApi';
import { toast } from '../lib/toast';
import { timeAgo } from '../lib/utils';
import { SettingGroup } from './SettingRow';
import { Button } from './ui/Button';

// Cleanup (GLOSSARY): what the bot keeps that nothing will act on again. Today, orphan runs: a failed
// run of a review that has no report and that the bot no longer tracks (a deleted branch, an MR
// closed before its first report), which Home would list as failed forever. Archiving moves them out
// of the journal, nothing is deleted: no confirmation, the toast says where they went.
export function CleanupSettings() {
  const { data: orphans, error, retry } = useOrphans();
  const archive = useArchiveOrphans();
  const run = (list: OrphanRun[]) => archive.mutate(list.map((o) => o.slug), {
    onSuccess: ({ archived }) => toast.success(archived.length === 1 ? 'Archived 1 orphan run' : `Archived ${archived.length} orphan runs`, { description: 'Moved to archive/ in the data folder. Nothing was deleted.' }),
    onError: (e) => toast.error('Could not archive', { description: e.message }),
  });
  const busy = archive.isPending;
  return (
    <SettingGroup title="Cleanup" description="Failed runs nothing will act on again: the review has no report and the bot no longer tracks it. Archiving takes them off Home and the jobs, and keeps their files.">
      {error && !orphans ? (
        <div role="alert" className="flex items-center gap-3 px-4 py-3 text-sm text-fg-muted">The cleanup could not be read ({error}).<Button size="sm" onClick={retry}>Try again</Button></div>
      ) : !orphans ? (
        <div aria-busy="true" aria-label="Loading the cleanup" className="h-12 animate-pulse motion-reduce:animate-none" />
      ) : orphans.length === 0 ? (
        <p className="px-4 py-3 text-sm text-fg-muted">Nothing to clean up.</p>
      ) : (
        <>
          {orphans.map((o) => (
            <div key={o.slug} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium" title={o.slug}>{o.slug.slice(o.slug.indexOf('/') + 1)}</div>
                <div className="truncate text-xs text-fg-muted" title={o.error ?? undefined}>Failed {timeAgo(o.lastRunAt)}{o.error ? ` · ${o.error}` : ''}</div>
              </div>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => run([o])}><Archive className="size-3.5" aria-hidden />Archive</Button>
            </div>
          ))}
          {orphans.length > 1 && (
            <div className="flex justify-end px-4 py-3">
              <Button size="sm" disabled={busy} onClick={() => run(orphans)}>{busy ? 'Archiving…' : `Archive all ${orphans.length}`}</Button>
            </div>
          )}
        </>
      )}
    </SettingGroup>
  );
}
