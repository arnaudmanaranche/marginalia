import { SkulletProvider } from 'skullet/react';
import { useTheme } from '../lib/theme';

// Loading skeletons follow the studio's own theme choice (Settings), not only the system's: with
// "light" chosen on a dark system they would otherwise be drawn in dark colours, white on white.
export function SkeletonTheme({ children }: { children: React.ReactNode }) {
  const [choice] = useTheme();
  return <SkulletProvider mode={choice} theme={{ animation: 'group-shimmer', speed: 'slow', radius: '4px' }}>{children}</SkulletProvider>;
}
