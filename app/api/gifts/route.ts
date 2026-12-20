import { validateGiftInput } from "@chotto/core";
import { createGift, isTemplateDisabled, track } from "@/lib/store";
import { err, guard, json, verifyTurnstile } from "@/lib/api";

export async function POST(req: Request) {
  const blocked = guard(req, "create", 20); if (blocked) return blocked;
  let body: unknown;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const parsed = validateGiftInput(body);
  if (!parsed.ok) return err(parsed.error);
  if (isTemplateDisabled(parsed.value.templateSlug)) return err("template_disabled", 403);
  const turnstile = (body as Record<string, unknown>).turnstileToken;
  if (!(await verifyTurnstile(req, turnstile))) return err("turnstile_failed", 403);
  const { gift, manageToken } = await createGift(parsed.value);
  track("gift_created");
  return json({ publicSlug: gift.publicSlug, manageToken, expiresAt: gift.expiresAt }, 201);
}
