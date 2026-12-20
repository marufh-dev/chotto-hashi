import { adminStats, setTemplateDisabled, updateGift } from "@/lib/store";
import { err, guard, isAdmin, json } from "@/lib/api";
export async function GET(req: Request) {
  if (!isAdmin(req)) return err("unauthorized", 401);
  return json(await adminStats());
}
export async function POST(req: Request) {
  const blocked = guard(req, "admin", 30); if (blocked) return blocked;
  if (!isAdmin(req)) return err("unauthorized", 401);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  if (body.action === "takedown" && typeof body.slug === "string") await updateGift(body.slug, { status: "reported" });
  else if (body.action === "disable-template" && typeof body.slug === "string") setTemplateDisabled(body.slug, true);
  else if (body.action === "enable-template" && typeof body.slug === "string") setTemplateDisabled(body.slug, false);
  else return err("bad_action");
  return json({ ok: true });
}
