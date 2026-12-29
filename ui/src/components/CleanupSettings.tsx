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
    onSuccess: ({ archived }) => toast.success(archived.length === 1 ? 'Archived 1 job' : `Archived ${archived.length} jobs`, { description: 'Moved to the archive folder. Nothing was deleted.' }),
    onError: (e) => toast.error('Could not archive', { description: e.message }),
  });
  const busy = archive.isPending;
  // The last group of the page: nothing is shown until there is something to archive.
  if (!orphans ? !error : orphans.length === 0) return null;
  return (
    <SettingGroup title="Old failed jobs" tip="Failed jobs that will not run again. Archiving removes them from Home and Activity and deletes nothing.">
      {!orphans ? (
        <div role="alert" className="flex items-center gap-3 py-3 text-sm text-fg-muted">The failed jobs could not be loaded ({error}).<Button size="sm" onClick={retry}>Try again</Button></div>
      ) : (
        <>
          {orphans.map((o) => (
            <div key={o.slug} className="flex items-center gap-3 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium" title={`Failed ${timeAgo(o.lastRunAt)}`}>{o.slug.slice(o.slug.indexOf('/') + 1)}</div>
                {o.error && <div className="truncate text-xs text-fg-muted" title={o.error}>{o.error}</div>}
              </div>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => run([o])}><Archive className="size-3.5" aria-hidden />Archive</Button>
            </div>
          ))}
          {orphans.length > 1 && (
            <div className="flex justify-end py-3">
              <Button size="sm" disabled={busy} onClick={() => run(orphans)}>{busy ? 'Archiving…' : 'Archive all'}</Button>
            </div>
          )}
        </>
      )}
    </SettingGroup>
  );
}
