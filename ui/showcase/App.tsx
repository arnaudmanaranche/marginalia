import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { TipLayer } from '../src/components/ds/TipLayer';
import { useTheme } from '../src/lib/theme';
import { BlockPage, ComponentPage } from './components/EntryPages';
import { Home } from './components/Home';
import { Shell } from './components/Shell';
import { Foundations, Introduction, Missing } from './components/StartPages';
import { LINKS, pageOf, usePath } from './lib/route';

function Current({ path }: { path: string }) {
  const page = pageOf(path);
  switch (page.kind) {
    case 'home': return <Home />;
    case 'introduction': return <Introduction />;
    case 'foundations': return <Foundations />;
    case 'component': return <ComponentPage entry={page.entry} />;
    case 'block': return <BlockPage entry={page.entry} />;
    case 'missing': return <Missing />;
  }
}

export function App() {
  const path = usePath();
  const [theme] = useTheme();
  useEffect(() => {
    const name = LINKS.find((l) => l.path === path)?.name;
    document.title = name ? `${name} · Marginalia UI` : 'Marginalia UI';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path]);
  return (
    <>
      <Shell path={path}><Current key={path} path={path} /></Shell>
      <TipLayer />
      <Toaster position="bottom-right" theme={theme} />
    </>
  );
}
