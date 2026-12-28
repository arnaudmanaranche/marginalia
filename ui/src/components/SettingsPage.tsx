import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '../lib/toast';
import { RotateCcw } from 'lucide-react';
import { pollNow, saveSettings, type Settings } from '../lib/api';
import { inTime } from '../lib/utils';
import { keys } from '../lib/queryKeys';
import { arrive } from '../lib/motion';
import { AppearanceSettings } from './AppearanceSettings';
import { CleanupSettings } from './CleanupSettings';
import { ProjectsSettings } from './ProjectsSettings';
import { SettingGroup, SettingRow } from './SettingRow';
import { Input } from './ds/Input';
import { Switch } from './ds/Switch';
import { Button } from './ui/Button';

type Draft = { pollIntervalMinutes: string; staleAfterDays: string; dailyBudgetUsd: string; allowedTargetBranches: string; excludeAuthors: string; showFullDiff: boolean };
type TextKey = Exclude<keyof Draft, 'showFullDiff'>;

const toDraft = (s: Settings): Draft => ({
  pollIntervalMinutes: String(s.pollIntervalMinutes),
  staleAfterDays: String(s.staleAfterDays),
  dailyBudgetUsd: String(s.dailyBudgetUsd),
  allowedTargetBranches: s.allowedTargetBranches.join(', '),
  excludeAuthors: s.excludeAuthors.join(', '),
  showFullDiff: s.showFullDiff,
});
const toList = (v: string) => [...new Set(v.split(/[,\s]+/).filter(Boolean))];

const FIELDS: { key: TextKey; label: string; hint: string; list?: boolean; decimal?: boolean; placeholder?: string }[] = [
  { key: 'pollIntervalMinutes', label: 'Check every (minutes)', hint: 'How often new or updated MRs are looked for. 1 to 1440.' },
  { key: 'staleAfterDays', label: 'Skip MRs idle for (days)', hint: 'MRs with no push for this long are not reviewed. Comments do not count. 1 to 365.' },
  { key: 'dailyBudgetUsd', label: 'Daily budget (USD)', hint: 'Limit for automatic jobs in a day. Reviews you ask for always run. 0 is no limit.', decimal: true },
  { key: 'allowedTargetBranches', label: 'Target branches', hint: 'Only MRs into these branches are reviewed. Empty reviews all.', list: true, placeholder: 'develop, main' },
  { key: 'excludeAuthors', label: 'Excluded authors', hint: 'GitLab usernames whose MRs are never reviewed. Draft MRs are always skipped.', list: true, placeholder: 'alice, bob' },
];

function patchOf(draft: Draft) {
  return {
    pollIntervalMinutes: Number(draft.pollIntervalMinutes),
    staleAfterDays: Number(draft.staleAfterDays),
    dailyBudgetUsd: Number(draft.dailyBudgetUsd),
    allowedTargetBranches: toList(draft.allowedTargetBranches),
    excludeAuthors: toList(draft.excludeAuthors),
    showFullDiff: draft.showFullDiff,
  };
}

// Everything in the bot group is read fresh by the bot on its next poll: no restart. Secrets, paths
// and the ALLOW_POSTING / ALLOW_PUSH gates stay in .env on purpose.
type Project = { key: string; kind: 'back' | 'front' | null; gitlabProjectId: string; url: string | null };

export function SettingsPage({ settings, defaults, projects = [], nextPollAt = null }: { settings: Settings | null; defaults: Settings | null; projects?: Project[]; nextPollAt?: string | null }) {
  const [draft, setDraft] = useState<Draft | null>(settings && toDraft(settings));
  const client = useQueryClient();
  const saveMutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => client.invalidateQueries({ queryKey: keys.reviews }),
  });
  const saving = saveMutation.isPending;
  // The server's values arrive after the first paint, and change when saved from elsewhere.
  const saved = settings ? JSON.stringify(toDraft(settings)) : null;
  useEffect(() => {
    if (settings) setDraft(toDraft(settings));
  }, [saved]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!draft || !settings || !defaults) return <div aria-busy="true" className="mx-auto h-64 max-w-3xl animate-pulse px-6 py-8 motion-reduce:animate-none" />;

  const dirty = JSON.stringify(draft) !== saved;
  const defaultDraft = toDraft(defaults);
  const save = async (patch: Parameters<typeof saveSettings>[0], message: string) => {
    try {
      await saveMutation.mutateAsync(patch);
      // Say when it takes effect, and offer not to wait.
      // A new poll interval moves the next poll: the old time would be wrong, so it is said without one.
      const moved = 'pollIntervalMinutes' in patch && patch.pollIntervalMinutes !== settings.pollIntervalMinutes;
      const when = nextPollAt && !moved ? `, ${inTime(nextPollAt)}` : '';
      toast.success(message, {
        description: `Applies at the next check${when}.`,
        action: { label: 'Check now', onClick: () => void pollNow().then(() => toast('Check queued'), (err: Error) => toast.error('Could not check now', { description: err.message })) },
      });
    } catch (err) {
      toast.error('Could not save the settings', { description: (err as Error).message });
    }
  };

  return (
    <form
      className="mx-auto max-w-3xl px-6 pt-8 pb-28"
      onSubmit={(e) => {
        e.preventDefault();
        void save(patchOf(draft), 'Settings saved');
      }}
    >
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>

      <AppearanceSettings />

      <SettingGroup title="Reviews" tip={projects.length > 1 ? `Applies to all ${projects.length} projects.` : undefined}>
        {FIELDS.map((f) => {
          const id = `setting-${f.key}`;
          const changedFromDefault = draft[f.key] !== defaultDraft[f.key];
          return (
            <SettingRow key={f.key} label={f.label} hint={f.hint} htmlFor={id} hintId={`${id}-hint`}>
              {changedFromDefault && (
                <Button variant="ghost" size="sm" disabled={saving} onClick={() => void save({ [f.key]: null }, `${f.label} reset to default`)} data-tip={`Default: ${defaultDraft[f.key] || 'empty'}`}>
                  <RotateCcw className="size-3.5" />Reset to default
                </Button>
              )}
              <Input
                id={id} value={draft[f.key]} changed={draft[f.key] !== toDraft(settings)[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                inputMode={f.list ? undefined : f.decimal ? 'decimal' : 'numeric'} placeholder={f.placeholder} aria-describedby={`${id}-hint`}
                className="sm:max-w-[12rem]"
              />
            </SettingRow>
          );
        })}
        <SettingRow label="Show the full diff" htmlFor="setting-showFullDiff" hintId="setting-showFullDiff-hint" hint="When off, a chapter shows only the files with a finding or a comment.">
          <Switch id="setting-showFullDiff" label="Show the full diff" describedBy="setting-showFullDiff-hint" checked={draft.showFullDiff} onChange={(on) => setDraft({ ...draft, showFullDiff: on })} />
        </SettingRow>
      </SettingGroup>

      <ProjectsSettings projects={projects} />

      <CleanupSettings />

      {/* Appears only when something changed, over the page's foot: Save is the one primary action. */}
      <AnimatePresence initial={false}>
        {dirty && (
          <m.div {...arrive} role="region" aria-label="Unsaved changes" className="fixed inset-x-0 bottom-0 z-30 px-6 pb-4 md:left-[var(--nav-w,0px)]">
            <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 rounded-xl border border-line-strong bg-surface px-4 py-3">
              <span className="text-sm">Unsaved changes</span>
              <span className="flex items-center gap-2">
                <Button variant="ghost" disabled={saving} onClick={() => setDraft(toDraft(settings))}>Discard</Button>
                <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</Button>
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </form>
  );
}
