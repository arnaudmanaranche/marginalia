import { useId } from 'react';

// Words that carry a tip and are not a control: focusable, so a keyboard or a tap reaches the tip
// (TipLayer draws it), and described by it for a screen reader.
export function Tip({ text, className, children }: { text: string; className?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <>
      <span data-tip={text} tabIndex={0} aria-describedby={id} className={className}>{children}</span>
      <span id={id} className="sr-only">{text}</span>
    </>
  );
}
