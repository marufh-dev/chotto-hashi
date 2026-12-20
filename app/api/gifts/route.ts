import { validateGiftInput } from "@chotto/core";
import { createGift, isEmailBanned, isTemplateDisabled, track } from "@/lib/store";
import { err, guard, json, verifyTurnstile } from "@/lib/api";
import { currentUser, isAdminAuthed } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

// Guest flow unchanged. Logged-in senders get sender_user_id attached (so the
// gift shows in their dashboard and earns notifications). Bans, disabled
// templates and maintenance mode are enforced here, server-side.
export async function POST(req: Request) {
  const blocked = guard(req, "create", 20); if (blocked) return blocked;
  let body: unknown;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const parsed = validateGiftInput(body);
  if (!parsed.ok) return err(parsed.error);
  const [settings, user] = await Promise.all([getSettings(), currentUser(req)]);
  if (settings.maintenance && !(await isAdminAuthed(req))) return err("maintenance", 503);
  if (settings.disabledTemplates.includes(parsed.value.templateSlug) || isTemplateDisabled(parsed.value.templateSlug))
    return err("template_disabled", 403);
  if (user?.banned) return err("banned", 403);
  if (parsed.value.creatorEmail && (await isEmailBanned(parsed.value.creatorEmail)))
    return err("email_banned", 403);
  if (user && (await isEmailBanned(user.email))) return err("email_banned", 403);
  const turnstile = (body as Record<string, unknown>).turnstileToken;
  if (!(await verifyTurnstile(req, turnstile))) return err("turnstile_failed", 403);
  const { gift, manageToken } = await createGift(parsed.value, user?.id);
  track("gift_created");
  return json({ publicSlug: gift.publicSlug, manageToken, expiresAt: gift.expiresAt }, 201);
}
