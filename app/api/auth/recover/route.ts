import { clientKey, err, guard, json } from "@/lib/api";
import {
  clearFailedLogins, generateRecoveryCode, hashPassword, hashRecoveryCode,
  lockoutStatus, publicUser, recordFailedLogin, startUserSession, verifyRecoveryCode,
} from "@/lib/auth";
import { deleteUserSessions, getUserByEmail, updateUser } from "@/lib/store";

// Password reset with the one-time recovery code shown at registration.
// Success rotates BOTH the password and the recovery code, kills every
// existing session, and logs the user in fresh. 5 bad codes lock 15 min.
export async function POST(req: Request) {
  const blocked = guard(req, "recover", 10); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  const code = typeof body.recoveryCode === "string" ? body.recoveryCode
    : typeof body.code === "string" ? body.code : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
  if (!email || !code) return err("missing_fields");
  if (newPassword.length < 8 || newPassword.length > 128) return err("weak_password");
  const lockKey = `recover:${email}:${clientKey(req)}`;
  if (lockoutStatus(lockKey).locked) return err("locked", 429);
  const user = await getUserByEmail(email);
  if (!user || !verifyRecoveryCode(code, user.recoveryHash)) {
    recordFailedLogin(lockKey);
    return err("invalid_recovery", 401);
  }
  if (user.banned) return err("banned", 403);
  clearFailedLogins(lockKey);
  const recoveryCode = generateRecoveryCode();
  await updateUser(user.id, {
    passwordHash: await hashPassword(newPassword),
    recoveryHash: hashRecoveryCode(recoveryCode),
  });
  await deleteUserSessions(user.id);
  const res = json({ user: publicUser(user), recoveryCode });
  res.headers.append("Set-Cookie", await startUserSession(user.id));
  return res;
}
