import type { ComponentEntry } from '../catalogue/types';
import { addCommand } from './install';
import { exampleOf } from './code';

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code}\n\`\`\``;

// A component's page as Markdown, to paste into a note or an agent's prompt.
export function markdownOf(entry: ComponentEntry): string {
  const install = addCommand(entry.source, 'npm');
  return [
    `# ${entry.name}`,
    entry.summary,
    entry.detail,
    install && `## Installation\n\n${fence('bash', install)}`,
    ...entry.examples.map(({ file, title, text }) => [`## ${title ?? 'Example'}`, text, fence('tsx', exampleOf(file).code)].filter(Boolean).join('\n\n')),
  ].filter(Boolean).join('\n\n') + '\n';
}
