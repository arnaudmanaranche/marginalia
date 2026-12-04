import { useCallback, useEffect, useRef, useState } from 'react';

// A run played again at speed: `at` is how far into the run it is (ms), null when not replaying. It
// takes 3 to 8 seconds whatever the run's length and ends by itself, back on the finished run. It
// steps every `REPLAY_TICK` ms, not every frame, and the bars glide between steps.
export const REPLAY_TICK = 80;
export function useReplay(total: number) {
  const [at, setAt] = useState<number | null>(null);
  const frame = useRef(0);
  const stop = useCallback(() => { cancelAnimationFrame(frame.current); setAt(null); }, []);
  const start = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const length = Math.min(8000, Math.max(3000, total / 10));
    const t0 = performance.now();
    let last = t0;
    const tick = (now: number) => {
      const p = (now - t0) / length;
      if (p >= 1) { setAt(null); return; }
      if (now - last >= REPLAY_TICK) { last = now; setAt(p * total); }
      frame.current = requestAnimationFrame(tick);
    };
    setAt(0);
    frame.current = requestAnimationFrame(tick);
  }, [total]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return { at, start, stop };
}
