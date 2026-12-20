import { err, guard, json } from "@/lib/api";
import { generateRecoveryCode, hashPassword, hashRecoveryCode, publicUser, startUserSession } from "@/lib/auth";
import { createUser, getUserByEmail, isEmailBanned } from "@/lib/store";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const blocked = guard(req, "register", 10); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 60) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!name || !EMAIL.test(email)) return err("missing_fields");
  if (password.length < 8 || password.length > 128) return err("weak_password");
  if (await isEmailBanned(email)) return err("email_banned", 403);
  if (await getUserByEmail(email)) return err("email_taken", 409);
  const recoveryCode = generateRecoveryCode();
  let user;
  try {
    user = await createUser({ name, email,
      passwordHash: await hashPassword(password), recoveryHash: hashRecoveryCode(recoveryCode) });
  } catch (e) {
    if (e instanceof Error && e.message === "supabase_409") return err("email_taken", 409);
    throw e;
  }
  const res = json({ user: publicUser(user), recoveryCode }, 201);
  res.headers.append("Set-Cookie", await startUserSession(user.id));
  return res;
}
