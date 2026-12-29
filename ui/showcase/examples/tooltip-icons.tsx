import { ExternalLink, RotateCw, Settings } from 'lucide-react';

const ICON = 'touch-target inline-flex size-9 items-center justify-center rounded-lg border border-line bg-surface hover:bg-sunken';

// <TipLayer /> is mounted once, at the root of the app.
export default function TooltipIcons() {
  return (
    <div className="flex gap-2">
      <button type="button" aria-label="Settings" data-tip="Settings" className={ICON}><Settings className="size-4" /></button>
      <button type="button" aria-label="Run again" data-tip="Run again" className={ICON}><RotateCw className="size-4" /></button>
      <button type="button" aria-label="Open in GitLab" data-tip="Open in GitLab" className={ICON}><ExternalLink className="size-4" /></button>
    </div>
  );
}
