"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TEMPLATES } from "@chotto/core";

/* ---------- shared helpers ---------- */
type User = { id?: string; name?: string; email?: string };
type Stamp = string | number | null | undefined;
type GiftItem = {
  slug: string; templateSlug: string; recipientName: string; senderName: string;
  status: string; createdAt: Stamp; openCount: number; noAttempts: number;
  openedAt?: Stamp; completedAt?: Stamp; repliedAt?: Stamp;
  lastReaction?: string | null; condition?: string | null;
};
type Notif = { id: string; kind: string; text: string; giftSlug?: string | null; read: boolean; createdAt: Stamp };
type Msg = { id: string; role: string; body: string; createdAt: Stamp; mine: boolean };

type Locale = "bn" | "en";
const templateName = (slug: string, locale: Locale = "bn") =>
  TEMPLATES.find(t => t.slug === slug)?.[locale].name ?? slug;
// Latin digits for dates/times in both locales (Bengali numerals confused users).
const fmt = (v: Stamp, locale: Locale = "bn") => {
  if (v === null || v === undefined || v === "") return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? ""
    : d.toLocaleString(locale === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
};
const STR = {
  bn: {
    loading: "লোড হচ্ছে…", login: "লগিন", logout: "লগআউট", account: "আমার অ্যাকাউন্ট",
    recoveryTitle: "রিকভারি কোডটা এখনই সেভ করো",
    recoveryBody: "পাসওয়ার্ড ভুলে গেলে এই কোড দিয়েই অ্যাকাউন্ট ফেরত পাবে। কোডটা আর কখনো দেখানো হবে না — স্ক্রিনশট নাও বা খাতায় লিখে রাখো, কারো সঙ্গে শেয়ার কোরো না।",
    copied: "কপি হয়েছে", copy: "কপি করো", goAccount: "আমার অ্যাকাউন্টে যাও",
    welcomeBack: "ফিরে এসেছো", recoverKicker: "অ্যাকাউন্ট ফেরত আনো",
    loginTitle: "লগিন করো", forgotTitle: "পাসওয়ার্ড ভুলে গেছো?",
    email: "ইমেইল", password: "পাসওয়ার্ড", recoveryCode: "রিকভারি কোড",
    recoveryPh: "রেজিস্ট্রেশনের সময় পাওয়া কোড", newPassword: "নতুন পাসওয়ার্ড",
    wait: "একটু অপেক্ষা…", setNewPassword: "নতুন পাসওয়ার্ড সেট করো",
    noAccount: "অ্যাকাউন্ট নেই?", register: "রেজিস্টার করো", backLogin: "লগিনে ফিরে যাও",
    authNote: "অ্যাকাউন্ট ছাড়াও উপহার বানানো যায় — অ্যাকাউন্ট থাকলে পাঠানো আর পাওয়া উপহার এক জায়গায় থাকে।",
    freeKicker: "একদম ফ্রি", registerTitle: "অ্যাকাউন্ট খোলো", yourName: "তোমার নাম",
    namePh: "যে নামে উপহার পাঠাবে", passwordHint: "কমপক্ষে ৮ অক্ষর। রেজিস্ট্রেশনের পর একটা রিকভারি কোড পাবে — সেটাই পাসওয়ার্ড ভুললে ভরসা।",
    haveAccount: "আগেই অ্যাকাউন্ট আছে?", loginLink: "লগিন করো",
    changedTitle: "পাসওয়ার্ড বদলানো হয়েছে", createdTitle: "অ্যাকাউন্ট তৈরি হয়ে গেছে",
    threadEmpty: "এখনো কোনো কথা হয়নি। প্রথম বার্তাটা তুমিই পাঠাও।",
    threadLabel: "কথোপকথন", replyLabel: "উত্তর লেখো", replyPh: "উত্তর লেখো…", send: "পাঠাও",
    threadFail: "কথোপকথন লোড করা গেল না।", sendFail: "বার্তা পাঠানো গেল না।",
    forName: (n: string) => `${n}-এর জন্য`, fromName: (n: string) => `${n}-এর কাছ থেকে`,
    sentAt: "পাঠানো", openedAt: "খুলেছে", completedAt: "পুরোটা পড়েছে", repliedAt: "উত্তর দিয়েছে",
    receivedAt: "পেয়েছো", openCount: "কতবার খুলেছে", noAttempts: "না বলার চেষ্টা",
    lastReaction: "শেষ সাড়া", condition: "শর্ত", viewGift: "উপহারটা দেখো",
    closeThread: "কথোপকথন বন্ধ করো", openThread: "কথোপকথন",
    loginFirst: "আগে লগিন করো",
    guestBody: "অ্যাকাউন্টে লগিন করলে পাঠানো উপহারের খবর, পাওয়া উপহার আর নোটিফিকেশন এখানেই দেখতে পাবে। অ্যাকাউন্ট ছাড়া বানানো উপহার এই ডিভাইসের",
    myGifts: "আমার উপহার", guestBodyEnd: "পাতায় আছে।",
    yourGifts: "তোমার উপহার", yourGiftsNamed: (n: string) => `${n}, তোমার উপহার`,
    tabSent: "পাঠানো", tabReceived: "পেয়েছি", tabNotifications: "নোটিফিকেশন",
    dashTabs: "অ্যাকাউন্টের অংশ", countSuffix: (n: number) => `${n}টি`,
    noneSent: "এখনো অ্যাকাউন্ট থেকে কোনো উপহার পাঠাওনি।", makeFirst: "প্রথমটা বানাও",
    noneReceived: "এখনো কেউ তোমাকে উপহার পাঠায়নি। লিংক শেয়ার করে ইশারা দিয়ে দাও।",
    noneNotifications: "কোনো নোটিফিকেশন নেই। উপহার খুললেই খবর পাবে।",
    markRead: "সব পড়া হিসেবে চিহ্নিত করো", view: "দেখো",
  },
  en: {
    loading: "Loading…", login: "Log in", logout: "Log out", account: "My account",
    recoveryTitle: "Save your recovery code now",
    recoveryBody: "If you forget your password, this code is how you get your account back. It will never be shown again — screenshot it or write it down, and never share it.",
    copied: "Copied", copy: "Copy", goAccount: "Go to my account",
    welcomeBack: "Welcome back", recoverKicker: "Recover your account",
    loginTitle: "Log in", forgotTitle: "Forgot your password?",
    email: "Email", password: "Password", recoveryCode: "Recovery code",
    recoveryPh: "The code from registration", newPassword: "New password",
    wait: "One moment…", setNewPassword: "Set new password",
    noAccount: "No account yet?", register: "Register", backLogin: "Back to log in",
    authNote: "You can make gifts without an account — an account keeps sent and received gifts in one place.",
    freeKicker: "Completely free", registerTitle: "Create your account", yourName: "Your name",
    namePh: "The name your gifts come from", passwordHint: "At least 8 characters. After registering you get a recovery code — that is your safety net if you forget.",
    haveAccount: "Already have an account?", loginLink: "Log in",
    changedTitle: "Password changed", createdTitle: "Your account is ready",
    threadEmpty: "No messages yet. Send the first one.",
    threadLabel: "Conversation", replyLabel: "Write a reply", replyPh: "Write a reply…", send: "Send",
    threadFail: "Could not load the conversation.", sendFail: "Could not send the message.",
    forName: (n: string) => `For ${n}`, fromName: (n: string) => `From ${n}`,
    sentAt: "Sent", openedAt: "Opened", completedAt: "Read fully", repliedAt: "Replied",
    receivedAt: "Received", openCount: "Times opened", noAttempts: "No attempts",
    lastReaction: "Last reaction", condition: "Condition", viewGift: "View the gift",
    closeThread: "Close conversation", openThread: "Conversation",
    loginFirst: "Log in first",
    guestBody: "Log in to see updates on gifts you sent, gifts you received, and notifications. Gifts made without an account live on this device under",
    myGifts: "My gifts", guestBodyEnd: ".",
    yourGifts: "Your gifts", yourGiftsNamed: (n: string) => `${n}, your gifts`,
    tabSent: "Sent", tabReceived: "Received", tabNotifications: "Notifications",
    dashTabs: "Account sections", countSuffix: (n: number) => `${n}`,
    noneSent: "You have not sent any gifts from your account yet.", makeFirst: "Make your first",
    noneReceived: "Nobody has sent you a gift yet. Share the link and drop a hint.",
    noneNotifications: "No notifications yet. You will hear as soon as a gift is opened.",
    markRead: "Mark all as read", view: "View",
  },
} as const;
const STATUS_EN: Record<string, string> = {
  delivered: "Sent", opened: "Opened", completed: "Read fully", replied: "Replied",
  active: "Active", revoked: "Turned off", expired: "Expired", reported: "Reported",
};
const ERRORS: Record<string, string> = {
  invalid_credentials: "ইমেইল বা পাসওয়ার্ড ঠিক নেই।",
  email_taken: "এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগিন করো।",
  weak_password: "পাসওয়ার্ডটা আরেকটু লম্বা করো (কমপক্ষে ৮ অক্ষর)।",
  invalid_email: "ইমেইল ঠিকানাটা ঠিক মনে হচ্ছে না।",
  missing_fields: "সব ঘর পূরণ করো।",
  banned: "এই অ্যাকাউন্টটা বন্ধ করা হয়েছে।",
  invalid_recovery_code: "রিকভারি কোডটা ঠিক নেই।",
  not_found: "খুঁজে পাওয়া গেল না।",
  unauthorized: "আগে লগিন করো।",
};
async function api<T = Record<string, unknown>>(url: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const res = await fetch(url, body === undefined ? undefined : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as T;
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} as T };
  }
}
function errText(data: unknown, fallback = "কিছু একটা গণ্ডগোল হয়েছে। আবার চেষ্টা করো।") {
  const d = data as { error?: string; message?: string };
  if (d?.message) return d.message;
  if (d?.error) return ERRORS[d.error] ?? (/[ঀ-৿]/.test(d.error) ? d.error : fallback);
  return fallback;
}

/* ---------- header auth nav ---------- */
export function AuthNav({ locale = "bn" }: { locale?: Locale }) {
  const en = locale === "en";
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const router = useRouter();
  const pathname = usePathname();
  // Refetch on every navigation + window focus: the header persists across
  // client-side route changes, so a mount-only fetch went stale after login.
  useEffect(() => {
    let live = true;
    const check = () => void api<{ user: User | null }>("/api/auth/me")
      .then(r => { if (live) setUser(r.ok ? r.data.user : null); });
    check();
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => { live = false; window.removeEventListener("focus", onFocus); document.removeEventListener("visibilitychange", onFocus); };
  }, [pathname]);
  // Reserve the exact login-link box while /api/auth/me resolves: no pop-in.
  if (user === undefined) return <span className="auth-nav-slot keep" aria-hidden>{en ? "Log in" : "লগিন"}</span>;
  if (!user) return <Link className="keep" href={en ? "/en/login" : "/login"}>{en ? "Log in" : "লগিন"}</Link>;
  return (
    <>
      <Link className="keep" href={en ? "/en/dashboard" : "/dashboard"}>{en ? "My account" : "আমার অ্যাকাউন্ট"}</Link>
      <button type="button" className="auth-logout keep" onClick={async () => {
        await api("/api/auth/logout", {});
        setUser(null);
        router.refresh();
      }}>{en ? "Log out" : "লগআউট"}</button>
    </>
  );
}

/* ---------- recovery code panel (shown once) ---------- */
function RecoveryPanel({ code, title, locale = "bn" }: { code: string; title: string; locale?: Locale }) {
  const t = STR[locale]; const prefix = locale === "en" ? "/en" : "";
  const [copied, setCopied] = useState(false);
  return (
    <div className="recovery-panel" role="status">
      <p className="kicker">{title}</p>
      <h2 className="serif" style={{ fontSize: "1.9rem", margin: "12px 0 8px" }}>{t.recoveryTitle}</h2>
      <p>{t.recoveryBody}</p>
      <div className="recovery-code">
        <code className="mono">{code}</code>
        <button type="button" className="btn ink" onClick={async () => {
          try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
        }}>{copied ? t.copied : t.copy}</button>
      </div>
      <p style={{ marginTop: 22 }}><Link className="btn" href={`${prefix}/dashboard`}>{t.goAccount}</Link></p>
    </div>
  );
}

/* ---------- login + recovery ---------- */
export function LoginForm({ locale = "bn" }: { locale?: Locale }) {
  const t = STR[locale]; const prefix = locale === "en" ? "/en" : "";
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "recover">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState("");

  if (newCode) return <RecoveryPanel code={newCode} title={t.changedTitle} locale={locale} />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    if (mode === "login") {
      const r = await api("/api/auth/login", { email, password });
      setBusy(false);
      if (!r.ok) { setError(errText(r.data)); return; }
      router.push(`${prefix}/dashboard`); router.refresh();
    } else {
      const r = await api<{ recoveryCode: string }>("/api/auth/recover", { email, recoveryCode, newPassword });
      setBusy(false);
      if (!r.ok) { setError(errText(r.data)); return; }
      setNewCode(r.data.recoveryCode);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <p className="kicker">{mode === "login" ? t.welcomeBack : t.recoverKicker}</p>
      <h1 className="serif auth-title">{mode === "login" ? t.loginTitle : t.forgotTitle}</h1>
      <label htmlFor="login-email">{t.email}</label>
      <input id="login-email" type="email" autoComplete="email" required value={email}
        onChange={e => setEmail(e.target.value)} placeholder="tomar@email.com" />
      {mode === "login" ? (
        <>
          <label htmlFor="login-password">{t.password}</label>
          <input id="login-password" type="password" autoComplete="current-password" required value={password}
            onChange={e => setPassword(e.target.value)} />
        </>
      ) : (
        <>
          <label htmlFor="recover-code">{t.recoveryCode}</label>
          <input id="recover-code" type="text" autoComplete="one-time-code" required value={recoveryCode}
            onChange={e => setRecoveryCode(e.target.value)} placeholder={t.recoveryPh} />
          <label htmlFor="recover-new-password">{t.newPassword}</label>
          <input id="recover-new-password" type="password" autoComplete="new-password" required minLength={8}
            value={newPassword} onChange={e => setNewPassword(e.target.value)} />
        </>
      )}
      {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
      <button type="submit" className="btn auth-submit" disabled={busy}>
        {busy ? t.wait : mode === "login" ? t.login : t.setNewPassword}
      </button>
      <div className="auth-alt">
        {mode === "login" ? (
          <>
            <button type="button" className="link-under auth-toggle" onClick={() => { setMode("recover"); setError(""); }}>
              {t.forgotTitle}
            </button>
            <span>{t.noAccount} <Link className="link-under" href={`${prefix}/register`}>{t.register}</Link></span>
          </>
        ) : (
          <button type="button" className="link-under auth-toggle" onClick={() => { setMode("login"); setError(""); }}>
            লগিনে ফিরে যাও
          </button>
        )}
      </div>
      <p className="auth-note">{t.authNote}</p>
    </form>
  );
}

/* ---------- register ---------- */
export function RegisterForm({ locale = "bn" }: { locale?: Locale }) {
  const t = STR[locale]; const prefix = locale === "en" ? "/en" : "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");

  if (code) return <RecoveryPanel code={code} title={t.createdTitle} locale={locale} />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const r = await api<{ recoveryCode: string }>("/api/auth/register", { name, email, password });
    setBusy(false);
    if (!r.ok) { setError(errText(r.data)); return; }
    setCode(r.data.recoveryCode);
  }

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <p className="kicker">{t.freeKicker}</p>
      <h1 className="serif auth-title">{t.registerTitle}</h1>
      <label htmlFor="register-name">{t.yourName}</label>
      <input id="register-name" type="text" autoComplete="name" required value={name}
        onChange={e => setName(e.target.value)} placeholder={t.namePh} />
      <label htmlFor="register-email">{t.email}</label>
      <input id="register-email" type="email" autoComplete="email" required value={email}
        onChange={e => setEmail(e.target.value)} placeholder="tomar@email.com" />
      <label htmlFor="register-password">{t.password}</label>
      <input id="register-password" type="password" autoComplete="new-password" required minLength={8}
        value={password} onChange={e => setPassword(e.target.value)} aria-describedby="register-password-hint" />
      <p id="register-password-hint" className="auth-note" style={{ marginTop: 8 }}>{t.passwordHint}</p>
      {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
      <button type="submit" className="btn auth-submit" disabled={busy}>{busy ? t.wait : t.registerTitle}</button>
      <div className="auth-alt">
        <span>{t.haveAccount} <Link className="link-under" href={`${prefix}/login`}>{t.loginLink}</Link></span>
      </div>
    </form>
  );
}

/* ---------- dashboard ---------- */
const STATUS: Record<string, { label: string; cls: string }> = {
  delivered: { label: "পাঠানো হয়েছে", cls: "badge-cobalt" },
  opened: { label: "খুলেছে", cls: "badge-mari" },
  completed: { label: "পুরোটা পড়েছে", cls: "badge-ink" },
  replied: { label: "উত্তর দিয়েছে", cls: "badge-verm" },
  active: { label: "চালু আছে", cls: "badge-cobalt" },
  revoked: { label: "বন্ধ করা", cls: "badge-muted" },
  expired: { label: "মেয়াদ শেষ", cls: "badge-muted" },
  reported: { label: "রিপোর্ট হয়েছে", cls: "badge-verm" },
};
function StatusBadge({ status, locale = "bn" }: { status: string; locale?: Locale }) {
  const s = STATUS[status] ?? { label: status, cls: "badge-muted" };
  return <span className={`badge ${s.cls}`}>{locale === "en" ? (STATUS_EN[status] ?? status) : s.label}</span>;
}

function Thread({ slug, locale = "bn" }: { slug: string; locale?: Locale }) {
  const t = STR[locale];
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await api<{ messages: Msg[] }>(`/api/gifts/${encodeURIComponent(slug)}/messages`);
    if (r.ok) setMessages(r.data.messages ?? []);
    else setError(errText(r.data, t.threadFail));
  }, [slug]);
  useEffect(() => { void load(); }, [load]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true); setError("");
    const r = await api<{ messages: Msg[] }>(`/api/gifts/${encodeURIComponent(slug)}/messages`, { body: body.trim() });
    setBusy(false);
    if (!r.ok) { setError(errText(r.data, t.sendFail)); return; }
    setBody("");
    if (r.data.messages) setMessages(r.data.messages); else void load();
  }

  return (
    <div className="thread">
      {messages === null && !error && <div className="skeleton loading-box" style={{ height: 90 }} role="status"><span className="spinner" aria-hidden />{t.loading}</div>}
      {messages !== null && messages.length === 0 && (
        <p className="empty-note" style={{ padding: 16 }}>{t.threadEmpty}</p>
      )}
      {messages !== null && messages.length > 0 && (
        <ol className="thread-list" aria-label={t.threadLabel}>
          {messages.map(m => (
            <li key={m.id} className={m.mine ? "bubble mine" : "bubble theirs"}>
              <p>{m.body}</p>
              <time>{fmt(m.createdAt, locale)}</time>
            </li>
          ))}
        </ol>
      )}
      {error && <p role="alert" className="alert">{error}</p>}
      <form className="thread-form" onSubmit={send}>
        <label className="sr-only" htmlFor={`reply-${slug}`}>{t.replyLabel}</label>
        <input id={`reply-${slug}`} type="text" value={body} maxLength={1000}
          onChange={e => setBody(e.target.value)} placeholder={t.replyPh} />
        <button type="submit" className="btn ink" disabled={busy || !body.trim()}>{t.send}</button>
      </form>
    </div>
  );
}

function GiftCard({ gift, direction, locale = "bn" }: { gift: GiftItem; direction: "sent" | "received"; locale?: Locale }) {
  const t = STR[locale]; const prefix = locale === "en" ? "/en" : "";
  const [open, setOpen] = useState(false);
  const other = direction === "sent" ? gift.recipientName : gift.senderName;
  // Received view: no sender-side tracking stats (privacy).
  const stamps: [string, Stamp][] = direction === "received"
    ? [[t.receivedAt, gift.createdAt]]
    : [[t.sentAt, gift.createdAt], [t.openedAt, gift.openedAt],
       [t.completedAt, gift.completedAt], [t.repliedAt, gift.repliedAt]];
  return (
    <article className="gift-card">
      <div className="gift-card-head">
        <div>
          <p className="gift-card-kicker">{templateName(gift.templateSlug, locale)}</p>
          <h3 className="serif gift-card-name">{direction === "sent" ? t.forName(other) : t.fromName(other)}</h3>
        </div>
        <StatusBadge status={gift.status} locale={locale} />
      </div>
      <dl className="gift-meta">
        {stamps.filter(([, v]) => fmt(v, locale)).map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{fmt(v, locale)}</dd></div>
        ))}
        {direction === "sent" && <>
          <div><dt>{t.openCount}</dt><dd>{gift.openCount ?? 0}</dd></div>
          <div><dt>{t.noAttempts}</dt><dd>{gift.noAttempts ?? 0}</dd></div>
          {gift.lastReaction && <div><dt>{t.lastReaction}</dt><dd>{gift.lastReaction}</dd></div>}
          {gift.condition && <div><dt>{t.condition}</dt><dd>{gift.condition}</dd></div>}
        </>}
      </dl>
      <div className="gift-card-actions">
        <Link className="btn ghost btn-sm" href={`${prefix}/g/${gift.slug}`}>{t.viewGift}</Link>
        <button type="button" className="btn ink btn-sm" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          {open ? t.closeThread : t.openThread}
        </button>
      </div>
      {open && <Thread slug={gift.slug} locale={locale} />}
    </article>
  );
}

type DashData = { user: User | null; sent: GiftItem[]; received: GiftItem[]; notifications: Notif[] };

export function Dashboard({ locale = "bn" }: { locale?: Locale }) {
  const t = STR[locale]; const prefix = locale === "en" ? "/en" : "";
  const [data, setData] = useState<DashData | null>(null);
  const [guest, setGuest] = useState(false);
  const [tab, setTab] = useState<"sent" | "received" | "notifications">("sent");

  const load = useCallback(async () => {
    const r = await api<DashData>("/api/dashboard");
    if (!r.ok || !r.data.user) { setGuest(true); return; }
    setData({ user: r.data.user, sent: r.data.sent ?? [], received: r.data.received ?? [], notifications: r.data.notifications ?? [] });
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (guest) return (
    <div className="wrap dash-head">
      <p className="kicker">{t.account}</p>
      <h1>{t.loginFirst}</h1>
      <p className="empty-note" style={{ margin: "26px 0" }}>
        {t.guestBody} <Link className="link-under" href={`${prefix}/my-gifts`}>{t.myGifts}</Link>{t.guestBodyEnd}
      </p>
      <div className="dash-actions">
        <Link className="btn" href={`${prefix}/login`}>{t.loginLink}</Link>
        <Link className="btn ghost" href={`${prefix}/register`}>{t.registerTitle}</Link>
      </div>
    </div>
  );
  if (!data) return <div className="wrap dash-head"><div className="skeleton loading-box" style={{ height: 320 }} role="status"><span className="spinner" aria-hidden />{t.loading}</div></div>;

  const unread = data.notifications.filter(n => !n.read).length;
  const tabs: { id: typeof tab; label: string; count: number }[] = [
    { id: "sent", label: t.tabSent, count: data.sent.length },
    { id: "received", label: t.tabReceived, count: data.received.length },
    { id: "notifications", label: t.tabNotifications, count: unread },
  ];

  async function markRead() {
    await api("/api/dashboard", { action: "mark-read" });
    void load();
  }

  return (
    <div className="wrap dash-head">
      <p className="kicker">{t.account}</p>
      <h1>{data.user?.name ? t.yourGiftsNamed(data.user.name) : t.yourGifts}</h1>
      {data.user?.email && <p className="dash-email mono">{data.user.email}</p>}
      <div className="dash-tabs" role="tablist" aria-label={t.dashTabs}>
        {tabs.map(t => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            className={tab === t.id ? "chip dash-tab active" : "chip dash-tab"}
            onClick={() => setTab(t.id)}>
            {t.label}{t.count > 0 && <span className="tab-count" aria-label={STR[locale].countSuffix(t.count)}>{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === "sent" && (
        data.sent.length === 0 ? (
          <>
            <p className="empty-note" style={{ margin: "26px 0" }}>{t.noneSent}</p>
            <Link className="btn" href={`${prefix}/gifts`}>{t.makeFirst}</Link>
          </>
        ) : (
          <div className="gift-grid">{data.sent.map(g => <GiftCard key={g.slug} gift={g} direction="sent" locale={locale} />)}</div>
        )
      )}

      {tab === "received" && (
        data.received.length === 0 ? (
          <p className="empty-note" style={{ margin: "26px 0" }}>{t.noneReceived}</p>
        ) : (
          <div className="gift-grid">{data.received.map(g => <GiftCard key={g.slug} gift={g} direction="received" locale={locale} />)}</div>
        )
      )}

      {tab === "notifications" && (
        data.notifications.length === 0 ? (
          <p className="empty-note" style={{ margin: "26px 0" }}>{t.noneNotifications}</p>
        ) : (
          <>
            {unread > 0 && (
              <p style={{ margin: "4px 0 18px" }}>
                <button type="button" className="btn ghost btn-sm" onClick={() => void markRead()}>{t.markRead}</button>
              </p>
            )}
            <ol className="notif-list">
              {data.notifications.map(n => (
                <li key={n.id} className={n.read ? "notif" : "notif unread"}>
                  <div>
                    <p>{n.text}</p>
                    <time>{fmt(n.createdAt, locale)}</time>
                  </div>
                  {n.giftSlug && <Link className="btn ghost btn-sm" href={`${prefix}/g/${n.giftSlug}`}>{t.view}</Link>}
                </li>
              ))}
            </ol>
          </>
        )
      )}
    </div>
  );
}
