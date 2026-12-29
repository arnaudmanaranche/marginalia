import { useMemo } from 'react';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '../lib/useCopy';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('tsx', typescript);
hljs.registerLanguage('xml', xml); // the JSX inside tsx

export function CopyIcon({ text, label }: { text: string; label: string }) {
  const [copied, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(text)} aria-label={copied ? 'Copied' : label} data-tip={label} className="touch-target inline-flex size-7 shrink-0 items-center justify-center rounded-md text-fg-subtle hover:bg-sunken hover:text-zinc-900 dark:hover:text-zinc-100">
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

// Highlighted code with its copy button, filling whatever card holds it.
export function Code({ code, lang = 'tsx' }: { code: string; lang?: 'tsx' | 'bash' }) {
  const html = useMemo(() => hljs.highlight(code, { language: lang }).value, [code, lang]);
  return (
    <div className="flex items-start gap-2 pr-2">
      <pre tabIndex={0} aria-label="Code" className="max-h-[32rem] min-w-0 flex-1 overflow-auto p-4 text-[13px] leading-relaxed"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
      <div className="pt-2.5"><CopyIcon text={code} label="Copy code" /></div>
    </div>
  );
}
