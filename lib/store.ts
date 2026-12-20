import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Gift, GiftEvent, GiftInput } from "@chotto/core";

// Data layer. Production: Supabase Postgres via PostgREST with service-role key
// (server only, RLS denies anon). Local/no-env: in-memory fallback so the full
// site runs and tests without external accounts. Never expose service key.
// Phase 2 adds: users, sessions, admin_sessions, messages, notifications,
// settings (key/value jsonb), email_bans, gift sender/recipient accounts,
// report notes, and a TTS audio cache (Supabase Storage bucket "tts").

interface Row { gift: Gift; manageHash: string; }
export interface Report { id: string; giftSlug: string; reason: string; details: string; status: string; note: string; createdAt: number; }
export interface User { id: string; name: string; email: string; banned: boolean; createdAt: number; }
export interface UserRecord extends User { passwordHash: string; recoveryHash: string; }
export interface Message { id: string; giftSlug: string; role: "sender" | "recipient"; body: string; authorUserId: string | null; createdAt: number; }
export interface Notification { id: string; userId: string; kind: string; text: string; giftSlug: string | null; read: boolean; createdAt: number; }
interface SessionRow { userId: string; expiresAt: number; }

const g = globalThis as unknown as {
  __chGifts?: Map<string, Row>; __chEvents?: GiftEvent[]; __chReports?: Report[];
  __chAnalytics?: Record<string, number>; __chDisabled?: Set<string>; __chRate?: Map<string, number[]>;
  __chUsers?: Map<string, UserRecord>; __chSessions?: Map<string, SessionRow>;
  __chAdminSessions?: Map<string, number>; __chMessages?: Message[]; __chNotifications?: Notification[];
  __chSettings?: Map<string, unknown>; __chEmailBans?: Set<string>; __chTtsCache?: Map<string, Buffer>;
  __chTtsBucketReady?: boolean;
};
g.__chGifts ??= new Map(); g.__chEvents ??= []; g.__chReports ??= []; g.__chAnalytics ??= {};
g.__chDisabled ??= new Set(); g.__chRate ??= new Map();
g.__chUsers ??= new Map(); g.__chSessions ??= new Map(); g.__chAdminSessions ??= new Map();
g.__chMessages ??= []; g.__chNotifications ??= []; g.__chSettings ??= new Map();
g.__chEmailBans ??= new Set(); g.__chTtsCache ??= new Map();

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
const enc = encodeURIComponent;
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
    senderUserId: (r.sender_user_id as string) || undefined,
    recipientUserId: (r.recipient_user_id as string) || undefined,
  };
}

export const slug = () => randomBytes(9).toString("base64url").replace(/[-_]/g, "x").slice(0, 12);
export const token = () => randomBytes(24).toString("base64url");
export const hash = (v: string) => createHash("sha256").update(v).digest("hex");
export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a), bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// ---------------------------------------------------------------- gifts
export async function createGift(input: GiftInput, senderUserId?: string): Promise<{ gift: Gift; manageToken: string }> {
  const manageToken = token();
  const now = Date.now();
  const gift: Gift = { ...input, id: crypto.randomUUID(), publicSlug: slug(), status: "active",
    createdAt: now, expiresAt: now + input.expiryDays * 86400_000, openCount: 0, noAttempts: 0,
    senderUserId: senderUserId || undefined };
  if (supabaseReady) {
    await sb("gifts", { method: "POST", body: JSON.stringify({
      id: gift.id, public_slug: gift.publicSlug, manage_token_hash: hash(manageToken),
      template_slug: gift.templateSlug, locale: gift.locale, sender_name: gift.senderName,
      recipient_name: gift.recipientName, relationship: gift.relationship, message: gift.message,
      theme: gift.theme, music: gift.music, photo_data_url: gift.photoDataUrl ?? null,
      voice_data_url: gift.voiceDataUrl ?? null, unlock_at: gift.unlockAt ?? null,
      creator_email: gift.creatorEmail ?? null, creator_mobile: gift.creatorMobile ?? null,
      sender_user_id: senderUserId ?? null,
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
    const rows = await sb(`gifts?public_slug=eq.${enc(publicSlug)}&select=*`);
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
    if (patch.senderUserId !== undefined) body.sender_user_id = patch.senderUserId ?? null;
    if (patch.recipientUserId !== undefined) body.recipient_user_id = patch.recipientUserId ?? null;
    if (Object.keys(body).length)
      await sb(`gifts?public_slug=eq.${enc(publicSlug)}`, { method: "PATCH", body: JSON.stringify(body) });
  } else {
    const row = g.__chGifts!.get(publicSlug); if (row) Object.assign(row.gift, patch);
  }
}
export async function deleteGift(publicSlug: string) {
  if (supabaseReady) await sb(`gifts?public_slug=eq.${enc(publicSlug)}`, { method: "DELETE" });
  else {
    g.__chGifts!.delete(publicSlug);
    g.__chEvents = g.__chEvents!.filter(e => e.giftId !== publicSlug);
    g.__chMessages = g.__chMessages!.filter(m => m.giftSlug !== publicSlug);
    g.__chNotifications = g.__chNotifications!.filter(n => n.giftSlug !== publicSlug);
  }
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

export async function listGiftsByUser(userId: string, side: "sender" | "recipient"): Promise<Gift[]> {
  if (supabaseReady) {
    const col = side === "sender" ? "sender_user_id" : "recipient_user_id";
    const rows = await sb(`gifts?${col}=eq.${enc(userId)}&select=*&order=created_at.desc&limit=200`);
    return (rows ?? []).map(rowToGift);
  }
  return [...g.__chGifts!.values()].map(r => r.gift)
    .filter(gift => (side === "sender" ? gift.senderUserId : gift.recipientUserId) === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}
export async function listAllGifts(limit = 1000): Promise<Gift[]> {
  if (supabaseReady) {
    const rows = await sb(`gifts?select=*&order=created_at.desc&limit=${limit}`);
    return (rows ?? []).map(rowToGift);
  }
  return [...g.__chGifts!.values()].map(r => r.gift).sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}
export async function deleteGiftsByUser(userId: string): Promise<number> {
  if (supabaseReady) {
    const rows = await sb(`gifts?sender_user_id=eq.${enc(userId)}`, { method: "DELETE" });
    return Array.isArray(rows) ? rows.length : 0;
  }
  const slugs = [...g.__chGifts!.values()].filter(r => r.gift.senderUserId === userId).map(r => r.gift.publicSlug);
  for (const s of slugs) await deleteGift(s);
  return slugs.length;
}

// ---------------------------------------------------------------- events
export async function addEvent(gift: Gift, type: string, payload: Record<string, string>) {
  const ev: GiftEvent = { id: crypto.randomUUID(), giftId: gift.publicSlug, type, payload, createdAt: Date.now() };
  if (supabaseReady) await sb("gift_events", { method: "POST", body: JSON.stringify({ id: ev.id, gift_slug: gift.publicSlug, type, payload }) });
  else g.__chEvents!.push(ev);
  return ev;
}
function rowToEvent(r: Record<string, unknown>): GiftEvent {
  return { id: r.id as string, giftId: r.gift_slug as string, type: r.type as string,
    payload: (r.payload as Record<string, string>) ?? {}, createdAt: Date.parse(r.created_at as string) };
}
export async function listEvents(publicSlug: string): Promise<GiftEvent[]> {
  if (supabaseReady) {
    const rows = await sb(`gift_events?gift_slug=eq.${enc(publicSlug)}&select=*&order=created_at.asc`);
    return (rows ?? []).map(rowToEvent);
  }
  return g.__chEvents!.filter(e => e.giftId === publicSlug);
}
export async function listEventsForSlugs(slugs: string[]): Promise<GiftEvent[]> {
  if (!slugs.length) return [];
  if (supabaseReady) {
    const rows = await sb(`gift_events?gift_slug=in.(${slugs.map(enc).join(",")})&select=*&order=created_at.asc&limit=2000`);
    return (rows ?? []).map(rowToEvent);
  }
  const set = new Set(slugs);
  return g.__chEvents!.filter(e => set.has(e.giftId));
}

// ---------------------------------------------------------------- reports
function rowToReport(r: Record<string, unknown>): Report {
  return { id: r.id as string, giftSlug: r.gift_slug as string, reason: r.reason as string,
    details: (r.details as string) ?? "", status: r.status as string, note: (r.note as string) ?? "",
    createdAt: Date.parse(r.created_at as string) };
}
export async function addReport(giftSlug: string, reason: string, details: string) {
  const rep: Report = { id: crypto.randomUUID(), giftSlug, reason, details, status: "open", note: "", createdAt: Date.now() };
  if (supabaseReady) await sb("reports", { method: "POST", body: JSON.stringify({ id: rep.id, gift_slug: giftSlug, reason, details }) });
  else g.__chReports!.push(rep);
  return rep;
}
export async function listReports(limit = 100): Promise<Report[]> {
  if (supabaseReady) {
    const rows = await sb(`reports?select=*&order=created_at.desc&limit=${limit}`);
    return (rows ?? []).map(rowToReport);
  }
  return [...g.__chReports!].sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}
export async function getReport(id: string): Promise<Report | null> {
  if (supabaseReady) {
    const rows = await sb(`reports?id=eq.${enc(id)}&select=*`);
    return rows?.[0] ? rowToReport(rows[0]) : null;
  }
  return g.__chReports!.find(r => r.id === id) ?? null;
}
export async function updateReport(id: string, patch: { status?: string; note?: string }) {
  if (supabaseReady) await sb(`reports?id=eq.${enc(id)}`, { method: "PATCH", body: JSON.stringify(patch) });
  else { const r = g.__chReports!.find(x => x.id === id); if (r) Object.assign(r, patch); }
}

// ---------------------------------------------------------------- users
function rowToUser(r: Record<string, unknown>): UserRecord {
  return { id: r.id as string, name: r.name as string, email: r.email as string,
    passwordHash: r.password_hash as string, recoveryHash: r.recovery_hash as string,
    banned: Boolean(r.banned), createdAt: Date.parse(r.created_at as string) };
}
export async function createUser(input: { name: string; email: string; passwordHash: string; recoveryHash: string }): Promise<UserRecord> {
  const user: UserRecord = { id: crypto.randomUUID(), name: input.name, email: input.email.toLowerCase(),
    passwordHash: input.passwordHash, recoveryHash: input.recoveryHash, banned: false, createdAt: Date.now() };
  if (supabaseReady) {
    await sb("users", { method: "POST", body: JSON.stringify({ id: user.id, name: user.name, email: user.email,
      password_hash: user.passwordHash, recovery_hash: user.recoveryHash }) });
  } else {
    if ([...g.__chUsers!.values()].some(u => u.email === user.email)) throw new Error("supabase_409");
    g.__chUsers!.set(user.id, user);
  }
  return user;
}
export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const e = email.toLowerCase();
  if (supabaseReady) {
    const rows = await sb(`users?email=eq.${enc(e)}&select=*`);
    return rows?.[0] ? rowToUser(rows[0]) : null;
  }
  return [...g.__chUsers!.values()].find(u => u.email === e) ?? null;
}
export async function getUserById(id: string): Promise<UserRecord | null> {
  if (supabaseReady) {
    const rows = await sb(`users?id=eq.${enc(id)}&select=*`);
    return rows?.[0] ? rowToUser(rows[0]) : null;
  }
  return g.__chUsers!.get(id) ?? null;
}
export async function updateUser(id: string, patch: { banned?: boolean; passwordHash?: string; recoveryHash?: string; name?: string }) {
  if (supabaseReady) {
    const body: Record<string, unknown> = {};
    if (patch.banned !== undefined) body.banned = patch.banned;
    if (patch.passwordHash) body.password_hash = patch.passwordHash;
    if (patch.recoveryHash) body.recovery_hash = patch.recoveryHash;
    if (patch.name) body.name = patch.name;
    if (Object.keys(body).length) await sb(`users?id=eq.${enc(id)}`, { method: "PATCH", body: JSON.stringify(body) });
  } else {
    const u = g.__chUsers!.get(id); if (u) Object.assign(u, patch);
  }
}
export async function listUsers(): Promise<User[]> {
  if (supabaseReady) {
    const rows = await sb("users?select=id,name,email,banned,created_at&order=created_at.desc&limit=500");
    return (rows ?? []).map((r: Record<string, unknown>) => ({ id: r.id as string, name: r.name as string,
      email: r.email as string, banned: Boolean(r.banned), createdAt: Date.parse(r.created_at as string) }));
  }
  return [...g.__chUsers!.values()].map(({ passwordHash, recoveryHash, ...u }) => { void passwordHash; void recoveryHash; return u; })
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function deleteUser(id: string): Promise<void> {
  if (supabaseReady) {
    await sb(`sessions?user_id=eq.${enc(id)}`, { method: "DELETE" });
    await sb(`notifications?user_id=eq.${enc(id)}`, { method: "DELETE" });
    await sb(`users?id=eq.${enc(id)}`, { method: "DELETE" });
    return;
  }
  g.__chUsers!.delete(id);
  for (const [k, v] of g.__chSessions!) if (v.userId === id) g.__chSessions!.delete(k);
  g.__chNotifications = g.__chNotifications!.filter(n => n.userId !== id);
}

// ---------------------------------------------------------------- sessions
export async function createSession(userId: string, tokenHash: string, expiresAt: number) {
  if (supabaseReady) await sb("sessions", { method: "POST", body: JSON.stringify({
    token_hash: tokenHash, user_id: userId, expires_at: new Date(expiresAt).toISOString() }) });
  else g.__chSessions!.set(tokenHash, { userId, expiresAt });
}
export async function getSessionUser(tokenHash: string): Promise<User | null> {
  if (supabaseReady) {
    const rows = await sb(`sessions?token_hash=eq.${tokenHash}&select=user_id,expires_at`);
    const row = rows?.[0];
    if (!row) return null;
    if (Date.parse(row.expires_at as string) < Date.now()) { await deleteSession(tokenHash); return null; }
    const u = await getUserById(row.user_id as string);
    if (!u) return null;
    const { passwordHash, recoveryHash, ...pub } = u; void passwordHash; void recoveryHash;
    return pub;
  }
  const s = g.__chSessions!.get(tokenHash);
  if (!s) return null;
  if (s.expiresAt < Date.now()) { g.__chSessions!.delete(tokenHash); return null; }
  const u = g.__chUsers!.get(s.userId);
  if (!u) return null;
  const { passwordHash, recoveryHash, ...pub } = u; void passwordHash; void recoveryHash;
  return pub;
}
export async function deleteSession(tokenHash: string) {
  if (supabaseReady) await sb(`sessions?token_hash=eq.${tokenHash}`, { method: "DELETE" });
  else g.__chSessions!.delete(tokenHash);
}
export async function deleteUserSessions(userId: string) {
  if (supabaseReady) await sb(`sessions?user_id=eq.${enc(userId)}`, { method: "DELETE" });
  else for (const [k, v] of g.__chSessions!) if (v.userId === userId) g.__chSessions!.delete(k);
}
export async function createAdminSession(tokenHash: string, expiresAt: number) {
  if (supabaseReady) await sb("admin_sessions", { method: "POST", body: JSON.stringify({
    token_hash: tokenHash, expires_at: new Date(expiresAt).toISOString() }) });
  else g.__chAdminSessions!.set(tokenHash, expiresAt);
}
export async function adminSessionValid(tokenHash: string): Promise<boolean> {
  if (supabaseReady) {
    const rows = await sb(`admin_sessions?token_hash=eq.${tokenHash}&select=expires_at`);
    const row = rows?.[0];
    if (!row) return false;
    if (Date.parse(row.expires_at as string) < Date.now()) { await deleteAdminSession(tokenHash); return false; }
    return true;
  }
  const exp = g.__chAdminSessions!.get(tokenHash);
  if (!exp) return false;
  if (exp < Date.now()) { g.__chAdminSessions!.delete(tokenHash); return false; }
  return true;
}
export async function deleteAdminSession(tokenHash: string) {
  if (supabaseReady) await sb(`admin_sessions?token_hash=eq.${tokenHash}`, { method: "DELETE" });
  else g.__chAdminSessions!.delete(tokenHash);
}
export async function deleteAllAdminSessions() {
  if (supabaseReady) await sb("admin_sessions?token_hash=not.is.null", { method: "DELETE" });
  else g.__chAdminSessions!.clear();
}

// ---------------------------------------------------------------- settings kv
export async function getSettingValue(key: string): Promise<unknown> {
  if (supabaseReady) {
    const rows = await sb(`settings?key=eq.${enc(key)}&select=value`);
    return rows?.[0]?.value ?? null;
  }
  return g.__chSettings!.get(key) ?? null;
}
export async function setSettingValue(key: string, value: unknown) {
  if (supabaseReady) {
    await sb("settings?on_conflict=key", { method: "POST",
      headers: { Prefer: "return=representation,resolution=merge-duplicates" },
      body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }) });
  } else g.__chSettings!.set(key, value);
}

// ---------------------------------------------------------------- email bans
export async function isEmailBanned(email: string): Promise<boolean> {
  const e = email.toLowerCase();
  if (supabaseReady) {
    const rows = await sb(`email_bans?email=eq.${enc(e)}&select=email`);
    return Boolean(rows?.length);
  }
  return g.__chEmailBans!.has(e);
}
export async function banEmail(email: string) {
  const e = email.toLowerCase();
  if (supabaseReady) {
    await sb("email_bans?on_conflict=email", { method: "POST",
      headers: { Prefer: "return=representation,resolution=merge-duplicates" },
      body: JSON.stringify({ email: e }) });
  } else g.__chEmailBans!.add(e);
}
export async function unbanEmail(email: string) {
  const e = email.toLowerCase();
  if (supabaseReady) await sb(`email_bans?email=eq.${enc(e)}`, { method: "DELETE" });
  else g.__chEmailBans!.delete(e);
}
export async function listEmailBans(): Promise<string[]> {
  if (supabaseReady) {
    const rows = await sb("email_bans?select=email&order=created_at.desc&limit=500");
    return (rows ?? []).map((r: Record<string, unknown>) => r.email as string);
  }
  return [...g.__chEmailBans!];
}

// ---------------------------------------------------------------- messages
function rowToMessage(r: Record<string, unknown>): Message {
  return { id: r.id as string, giftSlug: r.gift_slug as string, role: r.role as Message["role"],
    body: r.body as string, authorUserId: (r.author_user_id as string) ?? null,
    createdAt: Date.parse(r.created_at as string) };
}
export async function createMessage(giftSlug: string, role: Message["role"], body: string, authorUserId: string | null): Promise<Message> {
  const msg: Message = { id: crypto.randomUUID(), giftSlug, role, body, authorUserId, createdAt: Date.now() };
  if (supabaseReady) await sb("messages", { method: "POST", body: JSON.stringify({
    id: msg.id, gift_slug: giftSlug, role, body, author_user_id: authorUserId }) });
  else g.__chMessages!.push(msg);
  return msg;
}
export async function listMessages(giftSlug: string): Promise<Message[]> {
  if (supabaseReady) {
    const rows = await sb(`messages?gift_slug=eq.${enc(giftSlug)}&select=*&order=created_at.asc&limit=500`);
    return (rows ?? []).map(rowToMessage);
  }
  return g.__chMessages!.filter(m => m.giftSlug === giftSlug);
}

// ---------------------------------------------------------------- notifications
function rowToNotification(r: Record<string, unknown>): Notification {
  return { id: r.id as string, userId: r.user_id as string, kind: r.kind as string, text: r.text as string,
    giftSlug: (r.gift_slug as string) ?? null, read: Boolean(r.read),
    createdAt: Date.parse(r.created_at as string) };
}
export async function createNotification(userId: string, kind: string, text: string, giftSlug: string | null) {
  const n: Notification = { id: crypto.randomUUID(), userId, kind, text, giftSlug, read: false, createdAt: Date.now() };
  try {
    if (supabaseReady) await sb("notifications", { method: "POST", body: JSON.stringify({
      id: n.id, user_id: userId, kind, text, gift_slug: giftSlug }) });
    else g.__chNotifications!.push(n);
  } catch { /* notifications are best-effort; never fail the main action */ }
  return n;
}
export async function listNotifications(userId: string, limit = 50): Promise<Notification[]> {
  if (supabaseReady) {
    const rows = await sb(`notifications?user_id=eq.${enc(userId)}&select=*&order=created_at.desc&limit=${limit}`);
    return (rows ?? []).map(rowToNotification);
  }
  return g.__chNotifications!.filter(n => n.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}
export async function markNotificationsRead(userId: string, ids?: string[]) {
  if (supabaseReady) {
    const filter = ids?.length ? `&id=in.(${ids.map(enc).join(",")})` : "";
    await sb(`notifications?user_id=eq.${enc(userId)}&read=eq.false${filter}`,
      { method: "PATCH", body: JSON.stringify({ read: true }) });
  } else {
    for (const n of g.__chNotifications!)
      if (n.userId === userId && (!ids?.length || ids.includes(n.id))) n.read = true;
  }
}

// ---------------------------------------------------------------- rate limit / analytics / templates
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (g.__chRate!.get(key) ?? []).filter(t => now - t < windowMs);
  if (arr.length >= limit) { g.__chRate!.set(key, arr); return false; }
  arr.push(now); g.__chRate!.set(key, arr); return true;
}
export function track(event: string) { g.__chAnalytics![event] = (g.__chAnalytics![event] ?? 0) + 1; }
export const getAnalytics = () => ({ ...g.__chAnalytics });

export async function adminStats() {
  // Legacy shape kept for any old caller; /api/admin now builds richer data.
  const [gifts, reports] = await Promise.all([listAllGifts(1000), listReports(50)]);
  return { totalGifts: gifts.length, gifts, reports, analytics: g.__chAnalytics, disabled: [...g.__chDisabled!] };
}
export function setTemplateDisabled(slugName: string, disabled: boolean) {
  if (disabled) g.__chDisabled!.add(slugName); else g.__chDisabled!.delete(slugName);
}
export function syncDisabledTemplates(list: string[]) {
  g.__chDisabled = new Set(list);
}
export const isTemplateDisabled = (slugName: string) => g.__chDisabled!.has(slugName);

// ---------------------------------------------------------------- TTS cache
// Memory cache always (fast, per-instance). When Supabase is configured the
// MP3 also lives in the public Storage bucket "tts" keyed by sha256, so it
// survives restarts and is shared across instances. Cache failures are
// swallowed: TTS must still work straight from the upstream.
const TTS_MEM_MAX = 200;
export function ttsMemoryGet(key: string): Buffer | null {
  return g.__chTtsCache!.get(key) ?? null;
}
export function ttsMemoryPut(key: string, buf: Buffer) {
  if (g.__chTtsCache!.size >= TTS_MEM_MAX) {
    const first = g.__chTtsCache!.keys().next().value;
    if (first) g.__chTtsCache!.delete(first);
  }
  g.__chTtsCache!.set(key, buf);
}
async function ensureTtsBucket() {
  if (g.__chTtsBucketReady) return;
  try {
    await fetch(`${SB_URL}/storage/v1/bucket`, {
      method: "POST",
      headers: { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id: "tts", name: "tts", public: true }),
      cache: "no-store",
    }); // 409 (already exists) is fine
  } catch { /* best effort */ }
  g.__chTtsBucketReady = true;
}
export async function ttsStorageGet(key: string): Promise<Buffer | null> {
  if (!supabaseReady) return null;
  try {
    const res = await fetch(`${SB_URL}/storage/v1/object/public/tts/${key}.mp3`, { cache: "no-store" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length ? buf : null;
  } catch { return null; }
}
export async function ttsStoragePut(key: string, buf: Buffer) {
  if (!supabaseReady) return;
  try {
    await ensureTtsBucket();
    await fetch(`${SB_URL}/storage/v1/object/tts/${key}.mp3`, {
      method: "POST",
      headers: { apikey: SB_KEY!, Authorization: `Bearer ${SB_KEY}`,
        "Content-Type": "audio/mpeg", "x-upsert": "true" },
      body: new Uint8Array(buf),
      cache: "no-store",
    });
  } catch { /* best effort cache */ }
}
