const UNITS: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400, w: 604800 };

/** Parses "7d", "12h", "30m", "45s" or a bare number of seconds into seconds. */
export function durationToSeconds(value: string): number {
  const match = /^(\d+)\s*([smhdw]?)$/i.exec(value.trim());
  if (!match) throw new Error(`Invalid duration "${value}". Use forms like 7d, 12h or 3600.`);
  const amount = Number(match[1]);
  const unit = (match[2] || "s").toLowerCase();
  return amount * (UNITS[unit] ?? 1);
}
