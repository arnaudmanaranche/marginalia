import { z } from '@hono/zod-openapi';
import { ReviewId, nullable } from './common.ts';

// Cleanup (GLOSSARY): what the bot keeps that nothing will act on again, and the way to archive it.
export const OrphanRun = z.object({
  slug: ReviewId, project: z.string(),
  runs: z.number().int().describe('How many runs the journal keeps for it.'),
  lastRunAt: z.string().describe('When its latest run started.'),
  error: nullable(z.string()).describe('Why its latest run failed.'),
}).meta({ id: 'OrphanRun' });

export const Cleanup = z.object({
  orphans: z.array(OrphanRun).describe('Failed runs of a review that has no report and that the bot no longer tracks, newest first.'),
}).meta({ id: 'Cleanup' });

export const CleanupRequest = z.object({
  slugs: z.array(ReviewId).min(1).max(200).describe('The orphans to archive. One that is no longer an orphan is left where it is.'),
}).meta({ id: 'CleanupRequest' });

export const CleanupResult = z.object({
  archived: z.array(ReviewId).describe('The orphans moved to the archive.'),
}).meta({ id: 'CleanupResult' });
