import { addReport, getGift, updateGift } from "@/lib/store";
import { err, guard, json, verifyTurnstile } from "@/lib/api";
export async function POST(req: Request) {
  const blocked = guard(req, "report", 10); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const slug = typeof body.slug === "string" ? body.slug.slice(0, 20) : "";
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 80) : "";
  const details = typeof body.details === "string" ? body.details.trim().slice(0, 600) : "";
  if (!slug || !reason) return err("missing_fields");
  if (!(await verifyTurnstile(req, body.turnstileToken))) return err("turnstile_failed", 403);
  const gift = await getGift(slug);
  if (!gift) return err("not_found", 404);
  await addReport(slug, reason, details);
  return json({ ok: true }, 201);
}
