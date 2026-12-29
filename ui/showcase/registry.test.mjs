import { describe, expect, it } from 'vitest';
import { closure, importsOf, registryItems, registryName } from './registry.mjs';
import { posix } from 'node:path';

describe('the registry', () => {
  const items = registryItems();

  it('installs a component with every local file it imports', () => {
    for (const item of items) {
      const paths = item.files.map((f) => f.path);
      for (const file of item.files.filter((f) => /\.tsx?$/.test(f.path))) {
        for (const spec of importsOf(file.content).filter((s) => s.startsWith('.'))) {
          const base = posix.join(posix.dirname(file.path), spec);
          expect(paths.some((p) => p === `${base}.ts` || p === `${base}.tsx`), `${item.name}: ${file.path} imports ${spec}`).toBe(true);
        }
      }
    }
  });

  it('names the packages a component needs, with the version the studio uses', () => {
    const block = items.find((i) => i.name === 'code-block');
    expect(block.dependencies.map((d) => d.replace(/@[^@]+$/, ''))).toEqual(['@web-kits/audio', 'lucide-react', 'sonner']);
    expect(block.dependencies.join()).not.toContain('undefined');
  });

  it('leaves out a component that needs the API types', () => {
    expect(closure('components/ds/Severity.tsx')).toBeNull();
    expect(items.map((i) => i.name)).not.toContain('severity');
  });

  it('always carries the design tokens', () => {
    expect(items.every((i) => i.files.some((f) => f.path === 'tokens.css'))).toBe(true);
  });
});

describe('importsOf', () => {
  it('reads types, side effects and imports over several lines', () => {
    expect(importsOf("import type { A } from './a';\nimport {\n  b,\n} from '../b';\nimport './c.css';\nconst d = 'from';")).toEqual(['./a', '../b', './c.css']);
  });
});

it('names a component after its file', () => {
  expect(registryName('components/ds/LivePill.tsx')).toBe('live-pill');
});
