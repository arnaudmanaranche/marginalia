import { describe, expect, it } from 'vitest';
import { sourceLabels } from './sourceLabels';

const page = (ref: string) => ({ kind: 'page', ref });

describe('sourceLabels', () => {
  it('numbers links that would read the same', () => {
    expect(sourceLabels([page('https://app.notion.com/p/30b584cbca5180c295aaf2807139f1b2'), page('https://app.notion.com/p/342584cbca518138baa8eb51f7320790')]))
      .toEqual(['Notion page 1', 'Notion page 2']);
  });
  it('uses the title an address carries, else the site', () => {
    expect(sourceLabels([page('https://www.notion.so/team/Release-process-30b584cbca5180c295aaf2807139f1b2'), { kind: 'url', ref: 'https://example.com/a/b' }]))
      .toEqual(['Release process', 'example.com']);
  });
});
