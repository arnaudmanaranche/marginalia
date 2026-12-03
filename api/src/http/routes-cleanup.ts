import { Cleanup, CleanupRequest, CleanupResult } from '@worldia/marginalia-contract';
import { archiveOrphans, findOrphans } from '../orphan-runs-store.ts';
import { logger } from '../logger.ts';
import { currentScope, visibleProjects } from './request-scope.ts';
import { broadcast, readStatus } from './context.ts';
import { jsonBody, jsonOf, route } from './route-kit.ts';

// Cleanup (GLOSSARY), from Settings: the orphan runs of the projects this person sees, and the way
// to archive them. Hosted, it is the operator's to do, as the settings are.
export function cleanupRoutes(app: any) {
  app.openapi(route({
    method: 'get', path: '/api/cleanup', tags: ['Settings'], operationId: 'listCleanup',
    summary: 'What the bot keeps that nothing will act on again',
    description: 'Failed runs of a review that has no report and that the bot no longer tracks: nothing will run them again.',
    responses: { 200: jsonOf(Cleanup, 'The orphans.') }, errors: [],
  }), async (c: any) => {
    const status = await readStatus();
    return c.json({ orphans: await findOrphans(visibleProjects(), status?.mrs ?? []) }, 200);
  });

  app.openapi(route({
    method: 'post', path: '/api/cleanup', tags: ['Settings'], operationId: 'archiveOrphans',
    summary: 'Archive orphan runs',
    description: 'Moves each one to `<data>/archive/<day>/runs/`: gone from the studio, nothing deleted. One that is no longer an orphan stays.',
    request: { body: jsonBody(CleanupRequest) }, responses: { 200: jsonOf(CleanupResult, 'What was archived.') }, errors: [400, 403, 415],
  }), async (c: any) => {
    if (currentScope()) return c.json({ error: 'cleanup is done by the operator of this studio' }, 403);
    const { slugs } = c.req.valid('json');
    const status = await readStatus();
    const archived = await archiveOrphans(slugs, visibleProjects(), status?.mrs ?? []);
    if (archived.length) logger.info({ archived }, 'cleanup: orphan runs archived');
    broadcast();
    return c.json({ archived }, 200);
  });
}
