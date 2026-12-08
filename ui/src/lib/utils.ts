type ClassValue = string | number | false | null | undefined | ClassValue[] | Record<string, unknown>;

function flatten(input: ClassValue): string[] {
  if (!input && input !== 0) return [];
  if (Array.isArray(input)) return input.flatMap(flatten);
  if (typeof input === 'object') return Object.keys(input).filter((k) => input[k]);
  return [String(input)];
}

export const cn = (...inputs: ClassValue[]) => inputs.flatMap(flatten).join(' ');

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '?';
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function inTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const s = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  if (s <= 0) return 'any moment';
  if (s < 60) return `in ${s}s`;
  return `in ${Math.round(s / 60)} min`;
}
