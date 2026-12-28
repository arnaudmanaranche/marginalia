// What to call each linked source of a context item: the site, or the page's title when its address
// carries one, numbered when two would read the same. The kind alone ("page, page") tells nothing apart.
const ID = /-?[0-9a-f]{32}$/i;
const SITES: Record<string, string> = { 'notion.com': 'Notion', 'notion.so': 'Notion', 'atlassian.net': 'Confluence' };

function nameOf(kind: string, ref: string) {
  if (!/^https?:\/\//.test(ref)) return kind;
  const url = new URL(ref);
  const host = url.hostname.replace(/^www\./, '');
  const site = Object.entries(SITES).find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1];
  if (!site) return host;
  const title = (url.pathname.split('/').pop() ?? '').replace(ID, '').replace(/[-+]+/g, ' ').trim();
  return title && !/^\d+$/.test(title) ? title : `${site} ${kind}`;
}

export function sourceLabels(sources: { kind: string; ref: string }[]) {
  const names = sources.map((s) => nameOf(s.kind, s.ref));
  return names.map((name, i) => (names.indexOf(name) === names.lastIndexOf(name) ? name : `${name} ${names.slice(0, i + 1).filter((n) => n === name).length}`));
}
