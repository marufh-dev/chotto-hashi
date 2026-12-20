// Timezone wall-clock -> absolute instant, DST-aware, no dependencies.
// "2026-12-25T00:00" in Asia/Dhaka must become 2026-12-24T18:00:00Z;
// midnight in America/New_York is 05:00Z in winter, 04:00Z in summer.

function tzWallParts(ms: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0);
  return { y: get("year"), mo: get("month"), d: get("day"), h: get("hour") % 24, mi: get("minute"), s: get("second") };
}

/** Offset (tz wall clock minus UTC) in ms at a given instant. */
function tzOffsetMs(ms: number, timeZone: string): number {
  const p = tzWallParts(ms, timeZone);
  const asUtc = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
  return asUtc - Math.floor(ms / 1000) * 1000;
}

/** Interpret a datetime-local string ("YYYY-MM-DDTHH:mm[:ss]") as wall
 *  time in `timeZone` and return the absolute UTC instant (ms).
 *  Returns NaN for invalid input/timezone. */
export function wallTimeInTzToUtcMs(local: string, timeZone: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(local.trim());
  if (!m) return NaN;
  const [, y, mo, d, h, mi, s] = m;
  const wallAsUtc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +(s ?? 0));
  try {
    // Iterate: offset depends on the instant (DST), converge in 2-3 steps.
    let utc = wallAsUtc - tzOffsetMs(wallAsUtc, timeZone);
    for (let i = 0; i < 3; i++) {
      const next = wallAsUtc - tzOffsetMs(utc, timeZone);
      if (next === utc) break;
      utc = next;
    }
    return utc;
  } catch {
    return NaN;
  }
}

export function wallTimeInTzToIso(local: string, timeZone: string): string {
  const ms = wallTimeInTzToUtcMs(local, timeZone);
  return Number.isNaN(ms) ? "" : new Date(ms).toISOString();
}

export const CURATED_TIMEZONES = [
  "Asia/Dhaka", "Asia/Kolkata", "Asia/Karachi", "Asia/Dubai", "Asia/Singapore",
  "Europe/London", "America/New_York", "America/Chicago", "America/Denver",
  "America/Los_Angeles", "Australia/Sydney",
] as const;
