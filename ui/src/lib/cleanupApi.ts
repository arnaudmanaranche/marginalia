import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sendJson } from './fetchRetry';
import { keys } from './queryKeys';
import { useJson } from './useJson';

// Cleanup (GLOSSARY): the orphan runs, failed runs of a review that has no report and that the bot
// no longer tracks, and the way to archive them. Archived, they leave the jobs and Home's Needs you.
export interface OrphanRun { slug: string; project: string; runs: number; lastRunAt: string; error: string | null }

export const useOrphans = () => useJson<{ orphans: OrphanRun[] }, OrphanRun[]>(keys.cleanup, '/api/cleanup', (r) => r.orphans);

export function useArchiveOrphans() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (slugs: string[]) => sendJson<{ archived: string[] }>('POST', '/api/cleanup', { slugs }),
    // The jobs are under the runs' root: Home's failures go with them.
    onSettled: () => Promise.all([keys.cleanup, keys.jobs].map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}
