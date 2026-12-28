// What to call each linked source of a context item: the site, or the page's title when its address
// carries one, numbered when two would read the same. The kind alone ("page, page") tells nothing apart.
const ID = /-?[0-9a-f]{32}$/i;
const SITES: Record<string, string> = { 'notion.com': 'Notion', 'notion.so': 'Notion', 'atlassian.net': 'Confluence' };

function decoded(segment: string) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

// Not URL.parse: some browsers the build targets do not have it.
function parsed(ref: string) {
  try {
    return new URL(ref);
  } catch {
    return null;
  }
}

function nameOf(kind: string, ref: string) {
  if (!/^https?:\/\//.test(ref)) return kind;
  // The contract takes any string: a broken address must not take the page down.
  const url = parsed(ref);
  if (!url) return kind;
  const host = url.hostname.replace(/^www\./, '');
  const site = Object.entries(SITES).find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1];
  if (!site) return host;
  const title = decoded(url.pathname.split('/').pop() ?? '').replace(ID, '').replace(/[-+]+/g, ' ').trim();
  return title && !/^\d+$/.test(title) ? title : `${site} ${kind}`;
}

export function sourceLabels(sources: { kind: string; ref: string }[]) {
  const names = sources.map((s) => nameOf(s.kind, s.ref));
  // A number is skipped when a page is really called that.
  const used = new Set(names.filter((name) => names.indexOf(name) === names.lastIndexOf(name)));
  return names.map((name) => {
    if (names.indexOf(name) === names.lastIndexOf(name)) return name;
    let n = 1;
    while (used.has(`${name} ${n}`)) n += 1;
    used.add(`${name} ${n}`);
    return `${name} ${n}`;
  });
}
