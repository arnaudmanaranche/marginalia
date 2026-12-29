import { useEffect, useState } from 'react';

// The section being read: the last one whose heading has passed the top of the window. At the end of
// the page it is the last one, which may be too short to ever reach the top.
export function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(' ');
  useEffect(() => {
    const list = key.split(' ');
    const read = () => {
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = list.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 160);
      setActive(atEnd ? list[list.length - 1] : (passed.pop() ?? list[0]));
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [key]);
  return active;
}
