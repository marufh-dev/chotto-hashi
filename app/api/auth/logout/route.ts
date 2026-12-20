import { guard, json } from "@/lib/api";
import { endUserSession } from "@/lib/auth";

export async function POST(req: Request) {
  const blocked = guard(req, "logout", 30); if (blocked) return blocked;
  const res = json({ ok: true });
  res.headers.append("Set-Cookie", await endUserSession(req));
  return res;
}
