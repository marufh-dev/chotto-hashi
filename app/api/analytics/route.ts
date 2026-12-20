import { track } from "@/lib/store";
import { guard, json } from "@/lib/api";
const ALLOWED = ["card_play","template_view","make_start","preview","share_click","send_back"];
export async function POST(req: Request) {
  const blocked = guard(req, "analytics", 120); if (blocked) return blocked;
  try { const b = await req.json() as { event?: string }; if (b.event && ALLOWED.includes(b.event)) track(b.event); } catch {}
  return json({ ok: true });
}
