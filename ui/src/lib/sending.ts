import { useSyncExternalStore } from 'react';

// The reviews being sent to GitLab, by slug. Kept outside any component so a send started on one MR
// is still known after the reader moves to another, and back. Replaced, never changed in place, so
// the whole set can be read as one snapshot.
let sending: ReadonlySet<string> = new Set<string>();
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

function set(next: ReadonlySet<string>) {
  sending = next;
  listeners.forEach((l) => l());
}

export function trackSend<T>(slug: string, run: () => Promise<T>): Promise<T> {
  set(new Set([...sending, slug]));
  return run().finally(() => set(new Set([...sending].filter((s) => s !== slug))));
}

export const useSending = (slug: string | undefined) =>
  useSyncExternalStore(subscribe, () => (slug ? sending.has(slug) : false));

// Every review being sent: what Home leaves out of Needs you while it goes.
export const useSendingSlugs = () => useSyncExternalStore(subscribe, () => sending);
