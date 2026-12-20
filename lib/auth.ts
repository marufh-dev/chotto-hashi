import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import {
  adminSessionValid, createAdminSession, createSession, deleteAdminSession,
  deleteSession, getSessionUser, hash, safeEqual, type User,
} from "./store";

// Accounts + admin auth. Passwords: scrypt (node:crypto) with per-password
// salt. Sessions: random token in an httpOnly cookie, only its sha256 is
// stored server-side, so a DB leak does not leak usable sessions. Recovery
// codes are high-entropy, shown once, stored as sha256.

export type { User };
export const SESSION_COOKIE = "ch_session";
export const ADMIN_COOKIE = "ch_admin";
const SESSION_TTL_MS = 30 * 86400_000; // 30 days
const ADMIN_TTL_MS = 7 * 86400_000; // 7 days

// ------------------------------------------------------------ passwords
const scryptAsync = promisify(scrypt) as (
  password: string, salt: Buffer, keylen: number, options: { N: number; r: number; p: number },
) => Promise<Buffer>;
const SCRYPT = { N: 16384, r: 8, p: 1 };

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, 64, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64")}$${derived.toString("base64")}`;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = stored.split("$");
    if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, "base64");
    const derived = await scryptAsync(password, Buffer.from(saltB64, "base64"), expected.length,
      { N: Number(n), r: Number(r), p: Number(p) });
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch { return false; }
}

// ------------------------------------------------------------ recovery codes
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes
export function generateRecoveryCode(): string {
  const bytes = randomBytes(16);
  const chars = [...bytes].map(b => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  return [0, 4, 8, 12].map(i => chars.slice(i, i + 4).join("")).join("-");
}
const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const hashRecoveryCode = (code: string) => hash(normalizeCode(code));
export function verifyRecoveryCode(code: string, storedHash: string): boolean {
  return typeof code === "string" && code.length > 0 && safeEqual(hashRecoveryCode(code), storedHash);
}

// ------------------------------------------------------------ cookies
export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.get("cookie") ?? "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0) out[part.slice(0, eq).trim()] = decodeURIComponent(part.slice(eq + 1).trim());
  }
  return out;
}
function cookieHeader(name: string, value: string, maxAgeSec: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${secure}`;
}
export const sessionCookieHeader = (tokenValue: string) =>
  cookieHeader(SESSION_COOKIE, tokenValue, SESSION_TTL_MS / 1000);
export const clearSessionCookieHeader = () => cookieHeader(SESSION_COOKIE, "", 0);
export const adminCookieHeader = (tokenValue: string) =>
  cookieHeader(ADMIN_COOKIE, tokenValue, ADMIN_TTL_MS / 1000);
export const clearAdminCookieHeader = () => cookieHeader(ADMIN_COOKIE, "", 0);

// ------------------------------------------------------------ user sessions
export async function startUserSession(userId: string): Promise<string> {
  const tokenValue = randomBytes(32).toString("base64url");
  await createSession(userId, hash(tokenValue), Date.now() + SESSION_TTL_MS);
  return sessionCookieHeader(tokenValue);
}
export async function endUserSession(req: Request): Promise<string> {
  const tokenValue = parseCookies(req)[SESSION_COOKIE];
  if (tokenValue) await deleteSession(hash(tokenValue));
  return clearSessionCookieHeader();
}
export async function currentUser(req: Request): Promise<User | null> {
  const tokenValue = parseCookies(req)[SESSION_COOKIE];
  if (!tokenValue) return null;
  try { return await getSessionUser(hash(tokenValue)); } catch { return null; }
}
export const publicUser = (u: User) => ({ id: u.id, name: u.name, email: u.email, banned: u.banned });

// ------------------------------------------------------------ admin sessions
export async function startAdminSession(): Promise<string> {
  const tokenValue = randomBytes(32).toString("base64url");
  await createAdminSession(hash(tokenValue), Date.now() + ADMIN_TTL_MS);
  return adminCookieHeader(tokenValue);
}
export async function endAdminSession(req: Request): Promise<string> {
  const tokenValue = parseCookies(req)[ADMIN_COOKIE];
  if (tokenValue) await deleteAdminSession(hash(tokenValue));
  return clearAdminCookieHeader();
}
/** Admin via ch_admin session cookie, or the legacy x-admin-secret header
 *  (ADMIN_SECRET env) as a fallback. Fails closed when neither is set. */
export async function isAdminAuthed(req: Request): Promise<boolean> {
  const secret = process.env.ADMIN_SECRET;
  const given = req.headers.get("x-admin-secret") ?? "";
  if (secret && given && given.length === secret.length && safeEqual(given, secret)) return true;
  const tokenValue = parseCookies(req)[ADMIN_COOKIE];
  if (!tokenValue) return false;
  try { return await adminSessionValid(hash(tokenValue)); } catch { return false; }
}

// ------------------------------------------------------------ failed-login lockout
// In-memory, per key (e.g. "admin:<ip>"): 5 failures locks for 15 minutes.
// Best-effort on serverless (per instance); rate limits still apply on top.
interface LockState { fails: number; lockedUntil: number; }
const lockG = globalThis as unknown as { __chLocks?: Map<string, LockState> };
lockG.__chLocks ??= new Map();
export const LOCKOUT_MAX_FAILS = 5;
export const LOCKOUT_MS = 15 * 60_000;

export function lockoutStatus(key: string): { locked: boolean; retryAfterSec: number } {
  const s = lockG.__chLocks!.get(key);
  if (!s || s.lockedUntil <= Date.now()) return { locked: false, retryAfterSec: 0 };
  return { locked: true, retryAfterSec: Math.ceil((s.lockedUntil - Date.now()) / 1000) };
}
export function recordFailedLogin(key: string): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const s = lockG.__chLocks!.get(key) ?? { fails: 0, lockedUntil: 0 };
  if (s.lockedUntil && s.lockedUntil <= now) { s.fails = 0; s.lockedUntil = 0; }
  s.fails += 1;
  if (s.fails >= LOCKOUT_MAX_FAILS) s.lockedUntil = now + LOCKOUT_MS;
  lockG.__chLocks!.set(key, s);
  return lockoutStatus(key);
}
export function clearFailedLogins(key: string) {
  lockG.__chLocks!.delete(key);
}
