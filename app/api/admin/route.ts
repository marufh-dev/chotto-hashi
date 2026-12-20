import { TEMPLATES } from "@chotto/core";
import { clientKey, err, guard, json } from "@/lib/api";
import {
  clearFailedLogins, endAdminSession, hashPassword, isAdminAuthed,
  lockoutStatus, recordFailedLogin, startAdminSession, verifyPassword,
} from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/settings";
import { maskEmail, maskName } from "@/lib/privacy";
import {
  banEmail, deleteAllAdminSessions, deleteGift, deleteGiftsByUser,
  deleteUserSessions, getAnalytics, getGift, getReport, getSettingValue,
  deleteUser, getUserById, listAllGifts, listEmailBans, listEventsForSlugs, listReports, listUsers,
  setSettingValue, setTemplateDisabled, unbanEmail, updateGift, updateReport, updateUser,
} from "@/lib/store";

// Admin panel API. First run: no admin password hash exists yet, so GET
// returns setupNeeded=true and POST {action:"setup",password} creates it
// (scrypt hash in settings key "admin_auth"). After that, setup is locked
// forever (409 setup_locked) and login is rate-limited + locked out after
// 5 failures per IP for 15 minutes. The legacy x-admin-secret header
// (ADMIN_SECRET env) still authenticates as a fallback.

interface AdminAuth { hash: string; createdAt?: number; }
async function getAdminAuth(): Promise<AdminAuth | null> {
  try {
    const v = await getSettingValue("admin_auth") as AdminAuth | null;
    return v && typeof v.hash === "string" ? v : null;
  } catch { return null; }
}

export async function GET(req: Request) {
  const [adminAuth, authed] = await Promise.all([getAdminAuth(), isAdminAuthed(req)]);
  const setupNeeded = !adminAuth;
  if (!authed) return json({ setupNeeded, authed: false });
  const [settings, users, gifts, reports, emailBans] = await Promise.all([
    getSettings(), listUsers(), listAllGifts(1000), listReports(100), listEmailBans(),
  ]);
  const giftCount = new Map<string, number>();
  for (const gift of gifts)
    if (gift.senderUserId) giftCount.set(gift.senderUserId, (giftCount.get(gift.senderUserId) ?? 0) + 1);
  const giftBySlug = new Map(gifts.map(gift => [gift.publicSlug, gift]));
  const reportCount = new Map<string, number>();
  for (const r of reports) reportCount.set(r.giftSlug, (reportCount.get(r.giftSlug) ?? 0) + 1);
  const events = gifts.length ? await listEventsForSlugs(gifts.map(g => g.publicSlug)) : [];
  const openedCount = new Map<string, number>();
  let totalReplies = 0;
  for (const e of events) {
    if (e.type === "opened") openedCount.set(e.giftId, (openedCount.get(e.giftId) ?? 0) + 1);
    if (e.type === "replied" || e.type === "condition") totalReplies += 1;
  }
  const opensOf = (g: (typeof gifts)[number]) =>
    Math.max(g.openCount ?? 0, openedCount.get(g.publicSlug) ?? 0);
  // PRIVACY MINIMIZATION: the admin payload carries operational data only —
  // counts, template, status, dates, masked identifiers. No gift message,
  // photo, voice, reply/thread text, condition text, full email or full
  // names. Single exception: the report queue, where a recipient reported
  // that gift, so moderation may see its content (names still masked).
  return json({
    setupNeeded,
    authed: true,
    data: {
      settings,
      users: users.map(u => ({
        id: u.id, name: maskName(u.name), email: maskEmail(u.email),
        banned: u.banned, createdAt: u.createdAt, giftCount: giftCount.get(u.id) ?? 0,
      })),
      gifts: gifts.slice(0, 200).map(gift => ({
        slug: gift.publicSlug, templateSlug: gift.templateSlug,
        status: gift.status, createdAt: gift.createdAt, expiresAt: gift.expiresAt,
        openCount: opensOf(gift), reportCount: reportCount.get(gift.publicSlug) ?? 0,
        senderKind: gift.senderUserId ? "account" : "guest",
        hasPhoto: Boolean(gift.photoDataUrl), hasVoice: Boolean(gift.voiceDataUrl),
      })),
      reports: reports.map(r => {
        const gift = giftBySlug.get(r.giftSlug);
        return {
          id: r.id, giftSlug: r.giftSlug, reason: r.reason, details: r.details,
          status: r.status, note: r.note, createdAt: r.createdAt, moderation: true,
          gift: gift ? {
            senderName: maskName(gift.senderName), recipientName: maskName(gift.recipientName),
            message: gift.message, templateSlug: gift.templateSlug, status: gift.status,
          } : null,
        };
      }),
      emailBans: emailBans.map(maskEmail),
      stats: {
        totalGifts: gifts.length,
        totalUsers: users.length,
        totalReports: reports.length,
        openReports: reports.filter(r => r.status === "open").length,
        bannedUsers: users.filter(u => u.banned).length,
        totalReplies,
        totalOpens: gifts.reduce((sum, gift) => sum + opensOf(gift), 0),
        analytics: getAnalytics(),
      },
    },
  });
}

export async function POST(req: Request) {
  const blocked = guard(req, "admin", 60); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const action = typeof body.action === "string" ? body.action : "";
  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : "");

  // ---------------------------------------------------------- setup / login
  if (action === "setup") {
    if (await getAdminAuth()) return err("setup_locked", 409);
    const password = str("password");
    if (password.length < 10 || password.length > 128) return err("weak_password");
    await setSettingValue("admin_auth", { hash: await hashPassword(password), createdAt: Date.now() });
    const res = json({ ok: true, authed: true });
    res.headers.append("Set-Cookie", await startAdminSession());
    return res;
  }
  if (action === "login") {
    const adminAuth = await getAdminAuth();
    if (!adminAuth) return err("setup_needed", 409);
    const lockKey = `admin:${clientKey(req)}`;
    if (lockoutStatus(lockKey).locked) return err("locked", 429);
    if (!(await verifyPassword(str("password"), adminAuth.hash))) {
      const s = recordFailedLogin(lockKey);
      return s.locked ? err("locked", 429) : err("invalid_credentials", 401);
    }
    clearFailedLogins(lockKey);
    const res = json({ ok: true, authed: true });
    res.headers.append("Set-Cookie", await startAdminSession());
    return res;
  }
  if (action === "logout") {
    const res = json({ ok: true, authed: false });
    res.headers.append("Set-Cookie", await endAdminSession(req));
    return res;
  }

  // ---------------------------------------------------------- authed actions
  if (!(await isAdminAuthed(req))) return err("unauthorized", 401);

  switch (action) {
    case "change-password": {
      const current = str("current"), next = str("next");
      if (next.length < 10 || next.length > 128) return err("weak_password");
      const adminAuth = await getAdminAuth();
      const envSecret = process.env.ADMIN_SECRET;
      const ok = adminAuth
        ? await verifyPassword(current, adminAuth.hash)
        : Boolean(envSecret && current === envSecret);
      if (!ok) return err("invalid_credentials", 401);
      await setSettingValue("admin_auth", { hash: await hashPassword(next), createdAt: Date.now() });
      await deleteAllAdminSessions();
      const res = json({ ok: true });
      res.headers.append("Set-Cookie", await startAdminSession());
      return res;
    }
    case "settings": {
      const saved = await saveSettings(body.settings);
      if (!saved.ok) return err(saved.error);
      return json({ ok: true, settings: saved.value });
    }
    case "template-toggle": {
      const slugName = str("slug");
      if (!TEMPLATES.some(t => t.slug === slugName)) return err("unknown_template");
      const settings = await getSettings();
      const disabled = body.disabled === true;
      const list = disabled
        ? [...new Set([...settings.disabledTemplates, slugName])]
        : settings.disabledTemplates.filter(s => s !== slugName);
      const saved = await saveSettings({ disabledTemplates: list });
      if (!saved.ok) return err(saved.error);
      return json({ ok: true, settings: saved.value });
    }
    case "ban-user":
    case "unban-user": {
      const user = await getUserById(str("userId"));
      if (!user) return err("not_found", 404);
      await updateUser(user.id, { banned: action === "ban-user" });
      if (action === "ban-user") { await deleteUserSessions(user.id); await banEmail(user.email); }
      else await unbanEmail(user.email);
      return json({ ok: true });
    }
    case "delete-user": {
      const user = await getUserById(str("userId"));
      if (!user) return err("not_found", 404);
      await deleteGiftsByUser(user.id);
      await deleteUser(user.id);
      return json({ ok: true });
    }
    case "delete-user-gifts": {
      const user = await getUserById(str("userId"));
      if (!user) return err("not_found", 404);
      return json({ ok: true, deleted: await deleteGiftsByUser(user.id) });
    }
    case "gift-revoke":
    case "gift-delete": {
      const gift = await getGift(str("slug"));
      if (!gift) return err("not_found", 404);
      if (action === "gift-revoke") await updateGift(gift.publicSlug, { status: "revoked" });
      else await deleteGift(gift.publicSlug);
      return json({ ok: true });
    }
    case "report-dismiss":
    case "report-revoke":
    case "report-ban":
    case "report-note": {
      const report = await getReport(str("id"));
      if (!report) return err("not_found", 404);
      if (action === "report-note") {
        await updateReport(report.id, { note: str("note").trim().slice(0, 1000) });
        return json({ ok: true });
      }
      if (action === "report-revoke" || action === "report-ban") {
        const gift = await getGift(report.giftSlug);
        if (gift) {
          if (action === "report-ban") {
            if (gift.senderUserId) {
              await updateUser(gift.senderUserId, { banned: true });
              await deleteUserSessions(gift.senderUserId);
              const sender = await getUserById(gift.senderUserId);
              if (sender) await banEmail(sender.email);
            }
            if (gift.creatorEmail) await banEmail(gift.creatorEmail);
          }
          await updateGift(gift.publicSlug, { status: "revoked" });
        }
      }
      await updateReport(report.id, { status: action === "report-dismiss" ? "dismissed" : "actioned" });
      return json({ ok: true });
    }
    // Legacy actions from the phase-1 admin panel.
    case "takedown": {
      const gift = await getGift(str("slug"));
      if (!gift) return err("not_found", 404);
      await updateGift(gift.publicSlug, { status: "reported" });
      return json({ ok: true });
    }
    case "disable-template":
    case "enable-template": {
      setTemplateDisabled(str("slug"), action === "disable-template");
      const settings = await getSettings();
      const list = action === "disable-template"
        ? [...new Set([...settings.disabledTemplates, str("slug")])]
        : settings.disabledTemplates.filter(s => s !== str("slug"));
      await saveSettings({ disabledTemplates: list });
      return json({ ok: true });
    }
    default:
      return err("bad_action");
  }
}
