import { NextResponse } from "next/server";
import { rateLimit, safeEqual } from "./store";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const err = (code: string, status = 400) => json({ error: code }, status);

export function clientKey(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
export function guard(req: Request, action: string, limit = 30) {
  // Same-origin check for state-changing JSON APIs (CSRF defense in depth).
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return err("bad_origin", 403); } catch { return err("bad_origin", 403); }
  }
  if (!rateLimit(`${action}:${clientKey(req)}`, limit, 60_000)) return err("rate_limited", 429);
  return null;
}
export async function verifyTurnstile(req: Request, tokenValue: unknown): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // inactive until configured; rate limits still apply
  if (typeof tokenValue !== "string" || !tokenValue) return false;
  try {
    const body = new URLSearchParams({ secret, response: tokenValue });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = await res.json() as { success?: boolean };
    return Boolean(data.success);
  } catch { return false; }
}
export function isAdmin(req: Request): boolean {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return false; // fail closed
  const given = req.headers.get("x-admin-secret") ?? "";
  return given.length === secret.length && safeEqual(given, secret);
}
export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return false; // inactive without verified domain/key; never fake-send
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text }),
    });
    return res.ok;
  } catch { return false; }
}
