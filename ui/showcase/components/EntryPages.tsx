import { useEffect, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { Segmented } from '../../src/components/ds/Segmented';
import { BlockStory, storyLabel, storyNames, type BlockEntry } from '../catalogue/blocks';
import type { ComponentEntry } from '../catalogue/types';
import { asInstalled, exampleOf, storySource } from '../lib/code';
import { markdownOf } from '../lib/markdown';
import { useCopy } from '../lib/useCopy';
import { Install } from './Install';
import { ASIDE_ITEM, Page, Section } from './Page';
import { PlaygroundPanel } from './PlaygroundPanel';
import { Preview } from './Preview';

const REPOSITORY = 'https://github.com/arnaudmanaranche/marginalia/blob/main/ui/src';

const SourceLink = ({ source }: { source: string }) => (
  <a href={`${REPOSITORY}/${source}`} target="_blank" rel="noreferrer" className={ASIDE_ITEM}><FileCode2 className="size-4" aria-hidden />View source</a>
);

function CopyMarkdown({ entry }: { entry: ComponentEntry }) {
  const [copied, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(markdownOf(entry))} className={ASIDE_ITEM}>
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}{copied ? 'Copied' : 'Copy as Markdown'}
    </button>
  );
}

function ExamplePreview({ file, label }: { file: string; label: string }) {
  const { Demo, code } = exampleOf(file);
  return <Preview label={label} code={code}><Demo /></Preview>;
}

export function ComponentPage({ entry }: { entry: ComponentEntry }) {
  const [first, ...rest] = entry.examples;
  const sections = [
    ...(entry.playground ? [{ id: 'playground', label: 'Playground' }] : []),
    { id: 'installation', label: 'Installation' },
    ...rest.map((e) => ({ id: e.file, label: e.title ?? e.file })),
  ];
  return (
    <Page path={`components/${entry.id}`} group="Components" title={entry.name} summary={entry.summary} detail={entry.detail} sections={sections} actions={<><SourceLink source={entry.source} /><CopyMarkdown entry={entry} /></>}>
      <ExamplePreview file={first.file} label={entry.name} />
      {entry.playground && <Section id="playground" title="Playground"><PlaygroundPanel playground={entry.playground} name={entry.name} /></Section>}
      <Section id="installation" title="Installation"><Install source={entry.source} /></Section>
      {rest.map((e) => <Section key={e.file} id={e.file} title={e.title ?? e.file} text={e.text}><ExamplePreview file={e.file} label={e.title ?? e.file} /></Section>)}
    </Page>
  );
}

export function BlockPage({ entry }: { entry: BlockEntry }) {
  const names = storyNames(entry);
  const [story, setStory] = useState(names[0]);
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    let current = true;
    storySource(entry.source).then((text) => current && setCode(asInstalled(text)), () => current && setCode('// The story could not be loaded: reload the page.'));
    return () => { current = false; };
  }, [entry]);
  const states = names.length > 1 && <Segmented label="State" value={story} onChange={setStory} options={names.map((n) => ({ id: n, label: storyLabel(entry, n) }))} />;
  return (
    <Page path={`blocks/${entry.id}`} group="Blocks" title={entry.name} summary={entry.summary} detail={entry.detail} actions={<SourceLink source={entry.source} />} wide>
      <Preview label={entry.name} code={code} aside={states} wide><BlockStory key={story} entry={entry} story={story} /></Preview>
    </Page>
  );
}
