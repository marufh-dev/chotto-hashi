import { TEMPLATES } from "@chotto/core";
import { getSettingValue, setSettingValue, syncDisabledTemplates } from "./store";

// Site settings, editable from /admin. Stored as one jsonb row in the
// settings table under key "site" (memory fallback without Supabase env).
// The admin password hash lives under a separate key ("admin_auth") and is
// never part of this shape, so GET /api/settings can return it verbatim.

export interface Settings {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSub: string;
  announcement: string;
  contactEmail: string;
  footerText: string;
  maintenance: boolean;
  colors: { primary: string; accent: string; marigold: string };
  disabledTemplates: string[];
}

export const DEFAULT_SETTINGS: Settings = {
  siteName: "ছোট্ট হাসি",
  tagline: "ছোট্ট উপহার, মনে রাখার মতো হাসি।",
  heroTitle: "ছোট্ট উপহার, বড় হাসি।",
  heroSub: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ বানাও, লিংকটা পাঠিয়ে দাও, ওর সাড়াটাও পেয়ে যাও। অ্যাকাউন্ট নেই, পেমেন্ট নেই।",
  announcement: "",
  contactEmail: "hello@chottohashi.example",
  footerText: "ছোট্ট উপহার, মনে রাখার মতো হাসি। সব উপহার একদম ফ্রি, বাংলাদেশে তৈরি।",
  maintenance: false,
  colors: { primary: "#e23a1e", accent: "#1d3fae", marigold: "#f2a007" },
  disabledTemplates: [],
};

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KNOWN_TEMPLATES = new Set(TEMPLATES.map(t => t.slug));

function normalizeHex(v: string): string {
  const h = v.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}

/** Merge an untrusted partial over a base and validate. Strict: bad color or
 *  email is an error (admin sees it), over-long strings are an error too. */
export function validateSettings(
  input: unknown,
  base: Settings = DEFAULT_SETTINGS,
): { ok: true; value: Settings } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "invalid_settings" };
  const r = input as Record<string, unknown>;
  const out: Settings = { ...base, colors: { ...base.colors }, disabledTemplates: [...base.disabledTemplates] };
  const caps: [keyof Settings, number][] = [
    ["siteName", 60], ["tagline", 160], ["heroTitle", 120], ["heroSub", 300],
    ["announcement", 300], ["contactEmail", 120], ["footerText", 300],
  ];
  for (const [key, cap] of caps) {
    if (r[key] === undefined) continue;
    if (typeof r[key] !== "string") return { ok: false, error: "invalid_settings" };
    const v = (r[key] as string).trim();
    if (v.length > cap) return { ok: false, error: "invalid_settings" };
    (out[key] as string) = v;
  }
  if (!out.siteName) return { ok: false, error: "invalid_settings" };
  if (out.contactEmail && !EMAIL.test(out.contactEmail)) return { ok: false, error: "invalid_settings" };
  if (r.maintenance !== undefined) {
    if (typeof r.maintenance !== "boolean") return { ok: false, error: "invalid_settings" };
    out.maintenance = r.maintenance;
  }
  if (r.colors !== undefined) {
    if (!r.colors || typeof r.colors !== "object") return { ok: false, error: "invalid_settings" };
    const c = r.colors as Record<string, unknown>;
    for (const key of ["primary", "accent", "marigold"] as const) {
      if (c[key] === undefined) continue;
      if (typeof c[key] !== "string" || !HEX.test((c[key] as string).trim()))
        return { ok: false, error: "invalid_settings" };
      out.colors[key] = normalizeHex((c[key] as string).trim());
    }
  }
  if (r.disabledTemplates !== undefined) {
    if (!Array.isArray(r.disabledTemplates)) return { ok: false, error: "invalid_settings" };
    out.disabledTemplates = [...new Set(
      r.disabledTemplates.filter((s): s is string => typeof s === "string" && KNOWN_TEMPLATES.has(s)),
    )];
  }
  return { ok: true, value: out };
}

/** Lenient read: stored value merged over defaults, any bad field falls back
 *  to the default so the public site never breaks on a corrupt row. */
export async function getSettings(): Promise<Settings> {
  let stored: unknown = null;
  try { stored = await getSettingValue("site"); } catch { stored = null; }
  const parsed = stored ? validateSettings(stored) : null;
  const settings = parsed?.ok ? parsed.value : { ...DEFAULT_SETTINGS, colors: { ...DEFAULT_SETTINGS.colors } };
  syncDisabledTemplates(settings.disabledTemplates);
  return settings;
}

export async function saveSettings(input: unknown): Promise<{ ok: true; value: Settings } | { ok: false; error: string }> {
  const current = await getSettings();
  const parsed = validateSettings(input, current);
  if (!parsed.ok) return parsed;
  await setSettingValue("site", parsed.value);
  syncDisabledTemplates(parsed.value.disabledTemplates);
  return parsed;
}
