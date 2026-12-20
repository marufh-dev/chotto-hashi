import { err, guard, json } from "@/lib/api";
import { publicUser, startUserSession, verifyPassword } from "@/lib/auth";
import { getUserByEmail, rateLimit } from "@/lib/store";

export async function POST(req: Request) {
  const blocked = guard(req, "login", 20); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return err("missing_fields");
  if (!rateLimit(`login-email:${email}`, 20, 15 * 60_000)) return err("rate_limited", 429);
  const user = await getUserByEmail(email);
  // Same error for unknown email and wrong password: no account enumeration.
  if (!user || !(await verifyPassword(password, user.passwordHash)))
    return err("invalid_credentials", 401);
  if (user.banned) return err("banned", 403);
  const res = json({ user: publicUser(user) });
  res.headers.append("Set-Cookie", await startUserSession(user.id));
  return res;
}
