import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Gift, GiftEvent, GiftInput } from "@chotto/core";

// Data layer. Production: Supabase Postgres via PostgREST with service-role key
// (server only, RLS denies anon). Local/no-env: in-memory fallback so the full
// site runs and tests without external accounts. Never expose service key.

interface Row { gift: Gift; manageHash: string; }
const g = globalThis as unknown as { __chGifts?: Map<string, Row>; __chEvents?: GiftEvent[]; __chReports?: Report[]; __chAnalytics?: Record<string, number>; __chDisabled?: Set<string>; __chRate?: Map<string, number[]> };
g.__chGifts ??= new Map(); g.__chEvents ??= []; g.__chReports ??= []; g.__chAnalytics ??= {}; g.__chDisabled ??= new Set(); g.__chRate ??= new Map();
export interface Report { id: string; giftSlug: string; reason: string; details: string; status: string; createdAt: number; }

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const supabaseReady = Boolean(SB_URL && SB_KEY);

// One retry with backoff on transient Supabase/network failures (5xx, 525,
// fetch throw). Safe because: GET/PATCH/DELETE are idempotent here, and every
// POST body carries a client-generated UUID primary key, so a retried create
// that actually landed first time returns 409, which we treat as success
// instead of duplicating the gift/event/report.
async function sb(path: string, init: RequestInit = {}) {
  const method = (init.method ?? "GET").toUpperCase();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
        ...init,
        headers: { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers ?? {}) },
        cache: "no-store",
      });
      if (res.ok) {
        const text = await res.text();
        return text ? JSON.parse(text) : null;
      }
      if (attempt === 1 && method === "POST" && res.status === 409) return null;
      const transient = [429, 502, 503, 504, 525].includes(res.status);
      if (!transient || attempt === 1) throw new Error(`supabase_${res.status}`);
    } catch (err) {
      if (attempt === 1 || (err instanceof Error && err.message.startsWith("supabase_"))) throw err;
    }
    await new Promise(r => setTimeout(r, 300));
  }
}
function rowToGift(r: Record<string, unknown>): Gift {
  return {
    id: r.id as string, publicSlug: r.public_slug as string, templateSlug: r.template_slug as string,
    locale: r.locale as Gift["locale"], senderName: r.sender_name as string, recipientName: r.recipient_name as string,
    relationship: r.relationship as string, message: r.message as string, theme: r.theme as string, music: r.music as string,
    photoDataUrl: (r.photo_data_url as string) || undefined, voiceDataUrl: (r.voice_data_url as string) || undefined,
    unlockAt: (r.unlock_at as string) || undefined, expiryDays: 365,
    creatorEmail: (r.creator_email as string) || undefined, creatorMobile: (r.creator_mobile as string) || undefined,
    config: (r.config as Record<string, string>) ?? {}, status: r.status as Gift["status"],
    createdAt: Date.parse(r.created_at as string), expiresAt: Date.parse(r.expires_at as string),
    openCount: Number(r.open_count ?? 0), noAttempts: Number(r.no_attempts ?? 0),
  };
}

export const slug = () => randomBytes(9).toString("base64url").replace(/[-_]/g, "x").slice(0, 12);
export const token = () => randomBytes(24).toString("base64url");
export const hash = (v: string) => createHash("sha256").update(v).digest("hex");
export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function createGift(input: GiftInput): Promise<{ gift: Gift; manageToken: string }> {
  const manageToken = token();
  const now = Date.now();
  const gift: Gift = { ...input, id: crypto.randomUUID(), publicSlug: slug(), status: "active",
    createdAt: now, expiresAt: now + input.expiryDays * 86400_000, openCount: 0, noAttempts: 0 };
  if (supabaseReady) {
    await sb("gifts", { method: "POST", body: JSON.stringify({
      id: gift.id, public_slug: gift.publicSlug, manage_token_hash: hash(manageToken),
      template_slug: gift.templateSlug, locale: gift.locale, sender_name: gift.senderName,
      recipient_name: gift.recipientName, relationship: gift.relationship, message: gift.message,
      theme: gift.theme, music: gift.music, photo_data_url: gift.photoDataUrl ?? null,
      voice_data_url: gift.voiceDataUrl ?? null, unlock_at: gift.unlockAt ?? null,
      creator_email: gift.creatorEmail ?? null, creator_mobile: gift.creatorMobile ?? null,
      config: gift.config, status: "active", expires_at: new Date(gift.expiresAt).toISOString(),
    })});
  } else {
    g.__chGifts!.set(gift.publicSlug, { gift, manageHash: hash(manageToken) });
  }
  return { gift, manageToken };
}

export async function getGift(publicSlug: string): Promise<Gift | null> {
  if (!/^[A-Za-z0-9]{8,16}$/.test(publicSlug)) return null;
  if (supabaseReady) {
    const rows = await sb(`gifts?public_slug=eq.${encodeURIComponent(publicSlug)}&select=*`);
    return rows?.[0] ? rowToGift(rows[0]) : null;
  }
  return g.__chGifts!.get(publicSlug)?.gift ?? null;
}

export async function updateGift(publicSlug: string, patch: Partial<Gift>) {
  if (supabaseReady) {
    const body: Record<string, unknown> = {};
    if (patch.status) body.status = patch.status;
    if (patch.openCount !== undefined) body.open_count = patch.openCount;
    if (patch.noAttempts !== undefined) body.no_attempts = patch.noAttempts;
    if (patch.expiresAt) body.expires_at = new Date(patch.expiresAt).toISOString();
    await sb(`gifts?public_slug=eq.${encodeURIComponent(publicSlug)}`, { method: "PATCH", body: JSON.stringify(body) });
  } else {
    const row = g.__chGifts!.get(publicSlug); if (row) Object.assign(row.gift, patch);
  }
}
export async function deleteGift(publicSlug: string) {
  if (supabaseReady) await sb(`gifts?public_slug=eq.${encodeURIComponent(publicSlug)}`, { method: "DELETE" });
  else { g.__chGifts!.delete(publicSlug); g.__chEvents = g.__chEvents!.filter(e => e.giftId !== publicSlug); }
}

export async function giftByManageToken(manageToken: string): Promise<Gift | null> {
  if (!manageToken || manageToken.length < 20) return null;
  const h = hash(manageToken);
  if (supabaseReady) {
    const rows = await sb(`gifts?manage_token_hash=eq.${h}&select=*`);
    return rows?.[0] ? rowToGift(rows[0]) : null;
  }
  for (const row of g.__chGifts!.values()) if (safeEqual(row.manageHash, h)) return row.gift;
  return null;
}

export async function addEvent(gift: Gift, type: string, payload: Record<string, string>) {
  const ev: GiftEvent = { id: crypto.randomUUID(), giftId: gift.publicSlug, type, payload, createdAt: Date.now() };
  if (supabaseReady) await sb("gift_events", { method: "POST", body: JSON.stringify({ id: ev.id, gift_slug: gift.publicSlug, type, payload }) });
  else g.__chEvents!.push(ev);
  return ev;
}
export async function listEvents(publicSlug: string): Promise<GiftEvent[]> {
  if (supabaseReady) {
    const rows = await sb(`gift_events?gift_slug=eq.${encodeURIComponent(publicSlug)}&select=*&order=created_at.asc`);
    return (rows ?? []).map((r: Record<string, unknown>) => ({ id: r.id as string, giftId: publicSlug, type: r.type as string,
      payload: (r.payload as Record<string, string>) ?? {}, createdAt: Date.parse(r.created_at as string) }));
  }
  return g.__chEvents!.filter(e => e.giftId === publicSlug);
}

export async function addReport(giftSlug: string, reason: string, details: string) {
  const rep: Report = { id: crypto.randomUUID(), giftSlug, reason, details, status: "open", createdAt: Date.now() };
  if (supabaseReady) await sb("reports", { method: "POST", body: JSON.stringify({ id: rep.id, gift_slug: giftSlug, reason, details }) });
  else g.__chReports!.push(rep);
  return rep;
}

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (g.__chRate!.get(key) ?? []).filter(t => now - t < windowMs);
  if (arr.length >= limit) { g.__chRate!.set(key, arr); return false; }
  arr.push(now); g.__chRate!.set(key, arr); return true;
}
export function track(event: string) { g.__chAnalytics![event] = (g.__chAnalytics![event] ?? 0) + 1; }

export async function adminStats() {
  if (supabaseReady) {
    const [gifts, reports] = await Promise.all([
      sb("gifts?select=template_slug,status,open_count"), sb("reports?select=*&order=created_at.desc&limit=50")]);
    return { totalGifts: gifts?.length ?? 0, gifts: gifts ?? [], reports: reports ?? [], analytics: g.__chAnalytics, disabled: [...g.__chDisabled!] };
  }
  const gifts = [...g.__chGifts!.values()].map(r => r.gift);
  return { totalGifts: gifts.length, gifts, reports: g.__chReports, analytics: g.__chAnalytics, disabled: [...g.__chDisabled!] };
}
export function setTemplateDisabled(slugName: string, disabled: boolean) {
  if (disabled) g.__chDisabled!.add(slugName); else g.__chDisabled!.delete(slugName);
}
export const isTemplateDisabled = (slugName: string) => g.__chDisabled!.has(slugName);
