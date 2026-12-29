// The showcase's shadcn registry: each component as one JSON file (`r/<name>.json`) holding its source,
// every file it imports and the design tokens, so `shadcn add <url>` copies something that works.
// Built from ui/src itself: nothing here is written by hand or can go stale.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(UI, 'src');
const TOKENS = 'tokens.css';
// Where the files land in the project that installs them, keeping their relative imports true.
const TARGET = 'marginalia';

// Pieces that live outside the two primitive folders and stand on their own.
const EXTRA = ['components/CodeBlock.tsx', 'lib/toast.ts'];

export const registryName = (source) => basename(source).replace(/\.tsx?$/, '').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

const IMPORT = /(?:^|\n)\s*(?:import|export)\s[^;'"]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g;
export const importsOf = (code) => [...code.matchAll(IMPORT)].map((m) => m[1] ?? m[2]);

const packageOf = (spec) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/');

function resolveLocal(from, spec) {
  const base = posix.join(posix.dirname(from), spec);
  return [`${base}.ts`, `${base}.tsx`, base].find((f) => existsSync(join(SRC, f)));
}

// A source file with everything it reaches. `null` when that includes the API client or the contract:
// such a component belongs to the studio and cannot be installed on its own.
export function closure(entry) {
  const files = new Set();
  const packages = new Set();
  const queue = [entry];
  while (queue.length) {
    const file = queue.pop();
    if (files.has(file)) continue;
    if (file === 'lib/api.ts') return null;
    files.add(file);
    for (const spec of importsOf(readFileSync(join(SRC, file), 'utf8'))) {
      if (!spec.startsWith('.')) {
        packages.add(packageOf(spec));
        continue;
      }
      const local = resolveLocal(file, spec);
      if (!local) throw new Error(`${file} imports ${spec}, which is not in ui/src`);
      queue.push(local);
    }
  }
  if ([...packages].some((p) => p.startsWith('@worldia/'))) return null;
  return { files: [...files], packages: [...packages].filter((p) => p !== 'react' && p !== 'react-dom').sort() };
}

const sources = () => [
  ...['components/ds', 'components/ui'].flatMap((dir) => readdirSync(join(SRC, dir)).filter((f) => f.endsWith('.tsx') && !/\.(stories|test)\.tsx$/.test(f)).map((f) => `${dir}/${f}`)),
  ...EXTRA,
];

const fileOf = (path) => ({ path, type: 'registry:file', target: `${TARGET}/${path}`, content: readFileSync(join(SRC, path), 'utf8') });

export function registryItems() {
  const versions = JSON.parse(readFileSync(join(UI, 'package.json'), 'utf8')).dependencies;
  return sources().flatMap((source) => {
    const found = closure(source);
    if (!found) return [];
    return [{
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: registryName(source),
      type: 'registry:component',
      dependencies: found.packages.map((p) => `${p}@${versions[p]}`),
      files: [...found.files, TOKENS].map(fileOf),
    }];
  });
}

export function registryIndex(items) {
  return {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'marginalia',
    items: items.map(({ $schema, files, ...item }) => ({ ...item, files: files.map(({ content, ...file }) => file) })),
  };
}

// Serves the registry in dev, writes it into the build, and tells the site which names it holds.
export function registryPlugin() {
  const outputs = () => {
    const items = registryItems();
    return new Map([['r/registry.json', registryIndex(items)], ...items.map((item) => [`r/${item.name}.json`, item])]);
  };
  return {
    name: 'marginalia-registry',
    config: () => ({ define: { __REGISTRY__: JSON.stringify(registryItems().map((i) => i.name)) } }),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0].slice(1);
        const found = path.startsWith('r/') ? outputs().get(path) : undefined;
        if (!found) return next();
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(found));
      });
    },
    generateBundle() {
      for (const [fileName, content] of outputs()) this.emitFile({ type: 'asset', fileName, source: JSON.stringify(content, null, 2) });
    },
  };
}
