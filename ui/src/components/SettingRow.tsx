// A group of settings under one heading. What the group is about is in the heading's tip.
export function SettingGroup({ title, tip, children }: { title: string; tip?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="mt-8">
      <h2 data-tip={tip} className="w-fit text-base font-medium">{title}</h2>
      <div className="mt-2 divide-y divide-line">{children}</div>
    </section>
  );
}

// One setting: its label on the left, the control on the right (under it on a narrow screen). The
// explanation is the label's tip, and describes the control to a screen reader.
export function SettingRow({ label, hint, htmlFor, hintId, children }: { label: string; hint: string; htmlFor?: string; hintId: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
      <label htmlFor={htmlFor} data-tip={hint} className="text-sm font-medium">{label}</label>
      <p id={hintId} className="sr-only">{hint}</p>
      <div className="flex items-center justify-end gap-2 max-sm:w-full">{children}</div>
    </div>
  );
}
