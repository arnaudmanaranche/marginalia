import { describe, expect, it } from 'vitest';
import { sourceLabels } from './sourceLabels';

const page = (ref: string) => ({ kind: 'page', ref });

describe('sourceLabels', () => {
  it('numbers links that would read the same', () => {
    expect(sourceLabels([page('https://app.notion.com/p/30b584cbca5180c295aaf2807139f1b2'), page('https://app.notion.com/p/342584cbca518138baa8eb51f7320790')]))
      .toEqual(['Notion page 1', 'Notion page 2']);
  });
  it('keeps a broken address and reads an encoded title', () => {
    expect(sourceLabels([page('https://['), page('https://www.notion.so/Release%20process'), page('https://www.notion.so/100%')]))
      .toEqual(['page', 'Release process', '100%']);
  });
  it('never gives two links one name', () => {
    expect(sourceLabels([page('https://notion.so/Foo'), page('https://notion.so/Foo'), page('https://notion.so/Foo-1')]))
      .toEqual(['Foo 2', 'Foo 3', 'Foo 1']);
  });
  it('uses the title an address carries, else the site', () => {
    expect(sourceLabels([page('https://www.notion.so/team/Release-process-30b584cbca5180c295aaf2807139f1b2'), { kind: 'url', ref: 'https://example.com/a/b' }]))
      .toEqual(['Release process', 'example.com']);
  });
});
