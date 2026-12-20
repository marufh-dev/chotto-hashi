"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

const templateName = (slug: string) => TEMPLATES.find(t => t.slug === slug)?.bn.name ?? slug;
const fmt = (v: Stamp) => {
  if (v === null || v === undefined || v === "") return "";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" });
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
export function AuthNav() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const router = useRouter();
  useEffect(() => {
    void api<{ user: User | null }>("/api/auth/me").then(r => setUser(r.ok ? r.data.user : null));
  }, []);
  if (user === undefined) return <span className="auth-nav-slot" aria-hidden />;
  if (!user) return <Link className="keep" href="/login">লগিন</Link>;
  return (
    <>
      <Link className="keep" href="/dashboard">আমার অ্যাকাউন্ট</Link>
      <button type="button" className="auth-logout keep" onClick={async () => {
        await api("/api/auth/logout", {});
        setUser(null);
        router.refresh();
      }}>লগআউট</button>
    </>
  );
}

/* ---------- recovery code panel (shown once) ---------- */
function RecoveryPanel({ code, title }: { code: string; title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="recovery-panel" role="status">
      <p className="kicker">{title}</p>
      <h2 className="serif" style={{ fontSize: "1.9rem", margin: "12px 0 8px" }}>রিকভারি কোডটা এখনই সেভ করো</h2>
      <p>পাসওয়ার্ড ভুলে গেলে এই কোড দিয়েই অ্যাকাউন্ট ফেরত পাবে। কোডটা আর কখনো দেখানো হবে না — স্ক্রিনশট নাও বা খাতায় লিখে রাখো, কারো সঙ্গে শেয়ার কোরো না।</p>
      <div className="recovery-code">
        <code className="mono">{code}</code>
        <button type="button" className="btn ink" onClick={async () => {
          try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); }
        }}>{copied ? "কপি হয়েছে" : "কপি করো"}</button>
      </div>
      <p style={{ marginTop: 22 }}><Link className="btn" href="/dashboard">আমার অ্যাকাউন্টে যাও</Link></p>
    </div>
  );
}

/* ---------- login + recovery ---------- */
export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "recover">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newCode, setNewCode] = useState("");

  if (newCode) return <RecoveryPanel code={newCode} title="পাসওয়ার্ড বদলানো হয়েছে" />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    if (mode === "login") {
      const r = await api("/api/auth/login", { email, password });
      setBusy(false);
      if (!r.ok) { setError(errText(r.data)); return; }
      router.push("/dashboard"); router.refresh();
    } else {
      const r = await api<{ recoveryCode: string }>("/api/auth/recover", { email, recoveryCode, newPassword });
      setBusy(false);
      if (!r.ok) { setError(errText(r.data)); return; }
      setNewCode(r.data.recoveryCode);
    }
  }

  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <p className="kicker">{mode === "login" ? "ফিরে এসেছো" : "অ্যাকাউন্ট ফেরত আনো"}</p>
      <h1 className="serif auth-title">{mode === "login" ? "লগিন করো" : "পাসওয়ার্ড ভুলে গেছো?"}</h1>
      <label htmlFor="login-email">ইমেইল</label>
      <input id="login-email" type="email" autoComplete="email" required value={email}
        onChange={e => setEmail(e.target.value)} placeholder="tomar@email.com" />
      {mode === "login" ? (
        <>
          <label htmlFor="login-password">পাসওয়ার্ড</label>
          <input id="login-password" type="password" autoComplete="current-password" required value={password}
            onChange={e => setPassword(e.target.value)} />
        </>
      ) : (
        <>
          <label htmlFor="recover-code">রিকভারি কোড</label>
          <input id="recover-code" type="text" autoComplete="one-time-code" required value={recoveryCode}
            onChange={e => setRecoveryCode(e.target.value)} placeholder="রেজিস্ট্রেশনের সময় পাওয়া কোড" />
          <label htmlFor="recover-new-password">নতুন পাসওয়ার্ড</label>
          <input id="recover-new-password" type="password" autoComplete="new-password" required minLength={8}
            value={newPassword} onChange={e => setNewPassword(e.target.value)} />
        </>
      )}
      {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
      <button type="submit" className="btn auth-submit" disabled={busy}>
        {busy ? "একটু অপেক্ষা…" : mode === "login" ? "লগিন" : "নতুন পাসওয়ার্ড সেট করো"}
      </button>
      <div className="auth-alt">
        {mode === "login" ? (
          <>
            <button type="button" className="link-under auth-toggle" onClick={() => { setMode("recover"); setError(""); }}>
              পাসওয়ার্ড ভুলে গেছো?
            </button>
            <span>অ্যাকাউন্ট নেই? <Link className="link-under" href="/register">রেজিস্টার করো</Link></span>
          </>
        ) : (
          <button type="button" className="link-under auth-toggle" onClick={() => { setMode("login"); setError(""); }}>
            লগিনে ফিরে যাও
          </button>
        )}
      </div>
      <p className="auth-note">অ্যাকাউন্ট ছাড়াও উপহার বানানো যায় — অ্যাকাউন্ট থাকলে পাঠানো আর পাওয়া উপহার এক জায়গায় থাকে।</p>
    </form>
  );
}

/* ---------- register ---------- */
export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");

  if (code) return <RecoveryPanel code={code} title="অ্যাকাউন্ট তৈরি হয়ে গেছে" />;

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
      <p className="kicker">একদম ফ্রি</p>
      <h1 className="serif auth-title">অ্যাকাউন্ট খোলো</h1>
      <label htmlFor="register-name">তোমার নাম</label>
      <input id="register-name" type="text" autoComplete="name" required value={name}
        onChange={e => setName(e.target.value)} placeholder="যে নামে উপহার পাঠাবে" />
      <label htmlFor="register-email">ইমেইল</label>
      <input id="register-email" type="email" autoComplete="email" required value={email}
        onChange={e => setEmail(e.target.value)} placeholder="tomar@email.com" />
      <label htmlFor="register-password">পাসওয়ার্ড</label>
      <input id="register-password" type="password" autoComplete="new-password" required minLength={8}
        value={password} onChange={e => setPassword(e.target.value)} aria-describedby="register-password-hint" />
      <p id="register-password-hint" className="auth-note" style={{ marginTop: 8 }}>কমপক্ষে ৮ অক্ষর। রেজিস্ট্রেশনের পর একটা রিকভারি কোড পাবে — সেটাই পাসওয়ার্ড ভুললে ভরসা।</p>
      {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
      <button type="submit" className="btn auth-submit" disabled={busy}>{busy ? "একটু অপেক্ষা…" : "অ্যাকাউন্ট খোলো"}</button>
      <div className="auth-alt">
        <span>আগেই অ্যাকাউন্ট আছে? <Link className="link-under" href="/login">লগিন করো</Link></span>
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
function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, cls: "badge-muted" };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}

function Thread({ slug }: { slug: string }) {
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const r = await api<{ messages: Msg[] }>(`/api/gifts/${encodeURIComponent(slug)}/messages`);
    if (r.ok) setMessages(r.data.messages ?? []);
    else setError(errText(r.data, "কথোপকথন লোড করা গেল না।"));
  }, [slug]);
  useEffect(() => { void load(); }, [load]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true); setError("");
    const r = await api<{ messages: Msg[] }>(`/api/gifts/${encodeURIComponent(slug)}/messages`, { body: body.trim() });
    setBusy(false);
    if (!r.ok) { setError(errText(r.data, "বার্তা পাঠানো গেল না।")); return; }
    setBody("");
    if (r.data.messages) setMessages(r.data.messages); else void load();
  }

  return (
    <div className="thread">
      {messages === null && !error && <div className="skeleton" style={{ height: 90 }} aria-label="লোড হচ্ছে" />}
      {messages !== null && messages.length === 0 && (
        <p className="empty-note" style={{ padding: 16 }}>এখনো কোনো কথা হয়নি। প্রথম বার্তাটা তুমিই পাঠাও।</p>
      )}
      {messages !== null && messages.length > 0 && (
        <ol className="thread-list" aria-label="কথোপকথন">
          {messages.map(m => (
            <li key={m.id} className={m.mine ? "bubble mine" : "bubble theirs"}>
              <p>{m.body}</p>
              <time>{fmt(m.createdAt)}</time>
            </li>
          ))}
        </ol>
      )}
      {error && <p role="alert" className="alert">{error}</p>}
      <form className="thread-form" onSubmit={send}>
        <label className="sr-only" htmlFor={`reply-${slug}`}>উত্তর লেখো</label>
        <input id={`reply-${slug}`} type="text" value={body} maxLength={1000}
          onChange={e => setBody(e.target.value)} placeholder="উত্তর লেখো…" />
        <button type="submit" className="btn ink" disabled={busy || !body.trim()}>পাঠাও</button>
      </form>
    </div>
  );
}

function GiftCard({ gift, direction }: { gift: GiftItem; direction: "sent" | "received" }) {
  const [open, setOpen] = useState(false);
  const other = direction === "sent" ? gift.recipientName : gift.senderName;
  const stamps: [string, Stamp][] = [
    ["পাঠানো", gift.createdAt], ["খুলেছে", gift.openedAt],
    ["পুরোটা পড়েছে", gift.completedAt], ["উত্তর দিয়েছে", gift.repliedAt],
  ];
  return (
    <article className="gift-card">
      <div className="gift-card-head">
        <div>
          <p className="gift-card-kicker">{templateName(gift.templateSlug)}</p>
          <h3 className="serif gift-card-name">{direction === "sent" ? `${other}-এর জন্য` : `${other}-এর কাছ থেকে`}</h3>
        </div>
        <StatusBadge status={gift.status} />
      </div>
      <dl className="gift-meta">
        {stamps.filter(([, v]) => fmt(v)).map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>
        ))}
        <div><dt>কতবার খুলেছে</dt><dd>{gift.openCount ?? 0}</dd></div>
        <div><dt>না বলার চেষ্টা</dt><dd>{gift.noAttempts ?? 0}</dd></div>
        {gift.lastReaction && <div><dt>শেষ সাড়া</dt><dd>{gift.lastReaction}</dd></div>}
        {gift.condition && <div><dt>শর্ত</dt><dd>{gift.condition}</dd></div>}
      </dl>
      <div className="gift-card-actions">
        <Link className="btn ghost btn-sm" href={`/g/${gift.slug}`}>উপহারটা দেখো</Link>
        <button type="button" className="btn ink btn-sm" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          {open ? "কথোপকথন বন্ধ করো" : "কথোপকথন"}
        </button>
      </div>
      {open && <Thread slug={gift.slug} />}
    </article>
  );
}

type DashData = { user: User | null; sent: GiftItem[]; received: GiftItem[]; notifications: Notif[] };

export function Dashboard() {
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
      <p className="kicker">আমার অ্যাকাউন্ট</p>
      <h1>আগে লগিন করো</h1>
      <p className="empty-note" style={{ margin: "26px 0" }}>
        অ্যাকাউন্টে লগিন করলে পাঠানো উপহারের খবর, পাওয়া উপহার আর নোটিফিকেশন এখানেই দেখতে পাবে।
        অ্যাকাউন্ট ছাড়া বানানো উপহার এই ডিভাইসের <Link className="link-under" href="/my-gifts">আমার উপহার</Link> পাতায় আছে।
      </p>
      <div className="dash-actions">
        <Link className="btn" href="/login">লগিন করো</Link>
        <Link className="btn ghost" href="/register">অ্যাকাউন্ট খোলো</Link>
      </div>
    </div>
  );
  if (!data) return <div className="wrap dash-head"><div className="skeleton" style={{ height: 320 }} aria-label="লোড হচ্ছে" /></div>;

  const unread = data.notifications.filter(n => !n.read).length;
  const tabs: { id: typeof tab; label: string; count: number }[] = [
    { id: "sent", label: "পাঠানো", count: data.sent.length },
    { id: "received", label: "পেয়েছি", count: data.received.length },
    { id: "notifications", label: "নোটিফিকেশন", count: unread },
  ];

  async function markRead() {
    await api("/api/dashboard", { action: "mark-read" });
    void load();
  }

  return (
    <div className="wrap dash-head">
      <p className="kicker">আমার অ্যাকাউন্ট</p>
      <h1>{data.user?.name ? `${data.user.name}, তোমার উপহার` : "তোমার উপহার"}</h1>
      {data.user?.email && <p className="dash-email mono">{data.user.email}</p>}
      <div className="dash-tabs" role="tablist" aria-label="অ্যাকাউন্টের অংশ">
        {tabs.map(t => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
            className={tab === t.id ? "chip dash-tab active" : "chip dash-tab"}
            onClick={() => setTab(t.id)}>
            {t.label}{t.count > 0 && <span className="tab-count" aria-label={`${t.count}টি`}>{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === "sent" && (
        data.sent.length === 0 ? (
          <>
            <p className="empty-note" style={{ margin: "26px 0" }}>এখনো অ্যাকাউন্ট থেকে কোনো উপহার পাঠাওনি।</p>
            <Link className="btn" href="/gifts">প্রথমটা বানাও</Link>
          </>
        ) : (
          <div className="gift-grid">{data.sent.map(g => <GiftCard key={g.slug} gift={g} direction="sent" />)}</div>
        )
      )}

      {tab === "received" && (
        data.received.length === 0 ? (
          <p className="empty-note" style={{ margin: "26px 0" }}>এখনো কেউ তোমাকে উপহার পাঠায়নি। লিংক শেয়ার করে ইশারা দিয়ে দাও।</p>
        ) : (
          <div className="gift-grid">{data.received.map(g => <GiftCard key={g.slug} gift={g} direction="received" />)}</div>
        )
      )}

      {tab === "notifications" && (
        data.notifications.length === 0 ? (
          <p className="empty-note" style={{ margin: "26px 0" }}>কোনো নোটিফিকেশন নেই। উপহার খুললেই খবর পাবে।</p>
        ) : (
          <>
            {unread > 0 && (
              <p style={{ margin: "4px 0 18px" }}>
                <button type="button" className="btn ghost btn-sm" onClick={() => void markRead()}>সব পড়া হিসেবে চিহ্নিত করো</button>
              </p>
            )}
            <ol className="notif-list">
              {data.notifications.map(n => (
                <li key={n.id} className={n.read ? "notif" : "notif unread"}>
                  <div>
                    <p>{n.text}</p>
                    <time>{fmt(n.createdAt)}</time>
                  </div>
                  {n.giftSlug && <Link className="btn ghost btn-sm" href={`/g/${n.giftSlug}`}>দেখো</Link>}
                </li>
              ))}
            </ol>
          </>
        )
      )}
    </div>
  );
}

/* ---------- admin panel ---------- */
type Row = Record<string, unknown>;
type Settings = {
  siteName: string; tagline: string; heroTitle: string; heroSub: string;
  announcement: string; contactEmail: string; footerText: string;
  maintenance: boolean;
  colors: { primary: string; accent: string; marigold: string };
  disabledTemplates: string[];
};
type AdminData = { settings: Settings; users: Row[]; gifts: Row[]; reports: Row[]; stats: Row };
const str = (r: Row, ...keys: string[]) => {
  for (const k of keys) { const v = r[k]; if (typeof v === "string" && v) return v; if (typeof v === "number") return String(v); }
  return "";
};
const STAT_LABELS: Record<string, string> = {
  totalGifts: "মোট উপহার", gifts: "মোট উপহার", totalUsers: "মোট ব্যবহারকারী", users: "মোট ব্যবহারকারী",
  openReports: "খোলা রিপোর্ট", reports: "রিপোর্ট", totalOpens: "মোট খোলা হয়েছে", opens: "মোট খোলা হয়েছে",
  replies: "উত্তর এসেছে", totalReplies: "উত্তর এসেছে", messages: "বার্তা", completed: "পুরোটা পড়েছে",
  todayGifts: "আজকের উপহার", activeGifts: "চালু উপহার", revokedGifts: "বন্ধ উপহার", bannedUsers: "নিষিদ্ধ ব্যবহারকারী",
};

export function AdminPanel() {
  const [state, setState] = useState<"loading" | "setup" | "login" | "authed">("loading");
  const [data, setData] = useState<AdminData | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await api<{ setupNeeded: boolean; authed: boolean; data?: AdminData }>("/api/admin");
    if (!r.ok) { setError(errText(r.data, "অ্যাডমিন পাতা লোড করা গেল না।")); setState("login"); return; }
    if (r.data.setupNeeded) { setState("setup"); return; }
    if (!r.data.authed || !r.data.data) { setState("login"); return; }
    setData(r.data.data);
    setSettings(r.data.data.settings);
    setState("authed");
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function act(body: Row, successMsg?: string) {
    setBusy(true); setError(""); setNotice("");
    const r = await api("/api/admin", body);
    setBusy(false);
    if (!r.ok) { setError(errText(r.data)); return false; }
    if (successMsg) setNotice(successMsg);
    await load();
    return true;
  }

  if (state === "loading") return (
    <div className="wrap dash-head"><div className="skeleton" style={{ height: 300 }} aria-label="লোড হচ্ছে" /></div>
  );

  if (state === "setup" || state === "login") return (
    <div className="wrap dash-head">
      <p className="kicker">ছোট্ট হাসি · ভেতরের পাতা</p>
      <h1>অ্যাডমিন</h1>
      <form className="auth-card admin-auth" onSubmit={async e => {
        e.preventDefault();
        if (state === "setup" && password !== confirm) { setError("দুইবার দেওয়া পাসওয়ার্ড মিলছে না।"); return; }
        const ok = await act({ action: state === "setup" ? "setup" : "login", password });
        if (ok) { setPassword(""); setConfirm(""); }
      }}>
        {state === "setup" ? (
          <>
            <h2 className="serif auth-title" style={{ fontSize: "2rem" }}>প্রথমবারের সেটআপ</h2>
            <p className="alert">সতর্কতা: এই পাসওয়ার্ড শুধু মারুফের (Maruf) নিজের জন্য। যে আগে এই পাতায় এসে পাসওয়ার্ড সেট করবে, অ্যাডমিন তার হাতে যাবে — তাই এখনই শক্ত পাসওয়ার্ড দিয়ে সেট করে ফেলো, আর কারো সঙ্গে শেয়ার কোরো না।</p>
          </>
        ) : (
          <h2 className="serif auth-title" style={{ fontSize: "2rem" }}>অ্যাডমিন লগিন</h2>
        )}
        <label htmlFor="admin-password">{state === "setup" ? "নতুন অ্যাডমিন পাসওয়ার্ড" : "অ্যাডমিন পাসওয়ার্ড"}</label>
        <input id="admin-password" type="password" autoComplete={state === "setup" ? "new-password" : "current-password"}
          required minLength={state === "setup" ? 10 : undefined} value={password}
          onChange={e => setPassword(e.target.value)} />
        {state === "setup" && (
          <>
            <label htmlFor="admin-password-confirm">পাসওয়ার্ডটা আবার দাও</label>
            <input id="admin-password-confirm" type="password" autoComplete="new-password" required
              value={confirm} onChange={e => setConfirm(e.target.value)} />
            <p className="auth-note" style={{ marginTop: 8 }}>কমপক্ষে ১০ অক্ষর। ভুলে গেলে ফেরত আনার উপায় নেই, যত্নে রেখো।</p>
          </>
        )}
        {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
        <button type="submit" className="btn auth-submit" disabled={busy}>
          {busy ? "একটু অপেক্ষা…" : state === "setup" ? "পাসওয়ার্ড সেট করো" : "ঢোকো"}
        </button>
      </form>
    </div>
  );

  if (!data || !settings) return null;
  const stats = Object.entries(data.stats ?? {}).filter(([, v]) => typeof v === "number" || typeof v === "string");
  const set = (patch: Partial<Settings>) => setSettings(s => (s ? { ...s, ...patch } : s));
  const setColor = (key: keyof Settings["colors"], value: string) =>
    setSettings(s => (s ? { ...s, colors: { ...s.colors, [key]: value } } : s));

  return (
    <div className="wrap dash-head admin-panel">
      <p className="kicker">ছোট্ট হাসি · ভেতরের পাতা</p>
      <div className="admin-head">
        <h1>অ্যাডমিন</h1>
        <button type="button" className="btn ghost" disabled={busy}
          onClick={async () => { await act({ action: "logout" }); setData(null); setState("login"); }}>
          লগআউট
        </button>
      </div>
      {error && <p role="alert" className="alert">{error}</p>}
      {notice && <p role="status" className="notice">{notice}</p>}

      <h2 className="admin-h2">এক নজরে</h2>
      {stats.length === 0 ? <p className="empty-note">পরিসংখ্যান এখনো নেই।</p> : (
        <div className="stat-grid">
          {stats.map(([k, v]) => (
            <article key={k} className="stat">
              <p className="k">{STAT_LABELS[k] ?? k}</p>
              <p className="v">{String(v)}</p>
            </article>
          ))}
        </div>
      )}

      <h2 className="admin-h2">সাইট সেটিংস</h2>
      <form className="admin-form" onSubmit={e => { e.preventDefault(); void act({ action: "settings", settings }, "সেটিংস সেভ হয়েছে।"); }}>
        <div className="admin-grid-2">
          <div>
            <label htmlFor="set-site-name">সাইটের নাম</label>
            <input id="set-site-name" value={settings.siteName} onChange={e => set({ siteName: e.target.value })} />
          </div>
          <div>
            <label htmlFor="set-tagline">ট্যাগলাইন</label>
            <input id="set-tagline" value={settings.tagline} onChange={e => set({ tagline: e.target.value })} />
          </div>
          <div>
            <label htmlFor="set-hero-title">হোমের বড় শিরোনাম</label>
            <input id="set-hero-title" value={settings.heroTitle} onChange={e => set({ heroTitle: e.target.value })} />
          </div>
          <div>
            <label htmlFor="set-contact-email">যোগাযোগের ইমেইল</label>
            <input id="set-contact-email" type="email" value={settings.contactEmail}
              onChange={e => set({ contactEmail: e.target.value })} placeholder="hello@example.com" />
          </div>
        </div>
        <label htmlFor="set-hero-sub">হোমের উপ-শিরোনাম</label>
        <textarea id="set-hero-sub" rows={2} value={settings.heroSub} onChange={e => set({ heroSub: e.target.value })} />
        <label htmlFor="set-announcement">ঘোষণা বার (খালি রাখলে দেখাবে না)</label>
        <input id="set-announcement" value={settings.announcement} onChange={e => set({ announcement: e.target.value })}
          placeholder="যেমন: ঈদের জন্য নতুন কার্ড এসেছে" />
        <label htmlFor="set-footer-text">ফুটারের লেখা</label>
        <input id="set-footer-text" value={settings.footerText} onChange={e => set({ footerText: e.target.value })} />
        <fieldset className="admin-fieldset">
          <legend>রং</legend>
          <div className="admin-colors">
            {([["primary", "প্রধান রং (ভারমিলিয়ন)"], ["accent", "দ্বিতীয় রং (কোবাল্ট)"], ["marigold", "গাঁদা রং"]] as const).map(([key, label]) => (
              <div key={key} className="admin-color">
                <label htmlFor={`set-color-${key}`}>{label}</label>
                <span className="admin-color-row">
                  <input id={`set-color-${key}`} type="color" value={settings.colors[key]}
                    onChange={e => setColor(key, e.target.value)} aria-label={`${label} বেছে নাও`} />
                  <input type="text" className="mono" value={settings.colors[key]} aria-label={`${label} হেক্স কোড`}
                    onChange={e => setColor(key, e.target.value)} pattern="#[0-9a-fA-F]{6}" />
                </span>
              </div>
            ))}
          </div>
        </fieldset>
        <label className="admin-check" htmlFor="set-maintenance">
          <input id="set-maintenance" type="checkbox" checked={settings.maintenance}
            onChange={e => set({ maintenance: e.target.checked })} />
          <span>মেইনটেন্যান্স মোড — চালু থাকলে ভিজিটররা সাইটের বদলে অপেক্ষার বার্তা দেখবে (অ্যাডমিন পাতা খোলা থাকবে)</span>
        </label>
        <button type="submit" className="btn" disabled={busy} style={{ marginTop: 20 }}>সেটিংস সেভ করো</button>
      </form>

      <h2 className="admin-h2">টেমপ্লেট চালু / বন্ধ</h2>
      <ul className="admin-templates">
        {TEMPLATES.map(t => {
          const disabled = settings.disabledTemplates.includes(t.slug);
          return (
            <li key={t.slug} className={disabled ? "admin-template off" : "admin-template"}>
              <span>
                <strong className="serif">{t.bn.name}</strong>
                <span className="mono admin-template-slug">{t.slug}</span>
              </span>
              <button type="button" className={disabled ? "btn btn-sm" : "btn ghost btn-sm"} disabled={busy}
                aria-pressed={!disabled}
                onClick={() => void act({ action: "template-toggle", slug: t.slug, disabled: !disabled },
                  disabled ? `“${t.bn.name}” চালু করা হয়েছে।` : `“${t.bn.name}” বন্ধ করা হয়েছে।`)}>
                {disabled ? "চালু করো" : "বন্ধ করো"}
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="admin-h2">ব্যবহারকারী</h2>
      {data.users.length === 0 ? <p className="empty-note">এখনো কোনো ব্যবহারকারী নেই।</p> : (
        <div className="table-scroll">
          <table className="swiss">
            <thead><tr>
              <th scope="col">নাম</th><th scope="col">ইমেইল</th><th scope="col">উপহার</th>
              <th scope="col">অবস্থা</th><th scope="col">কাজ</th>
            </tr></thead>
            <tbody>
              {data.users.map(u => {
                const id = str(u, "id", "userId");
                const banned = u.banned === true || u.disabled === true || str(u, "status") === "banned";
                return (
                  <tr key={id}>
                    <td><strong>{str(u, "name") || "—"}</strong></td>
                    <td className="mono">{str(u, "email")}</td>
                    <td>{str(u, "giftCount", "gifts", "sentCount") || "—"}</td>
                    <td><span className={`badge ${banned ? "badge-verm" : "badge-cobalt"}`}>{banned ? "নিষিদ্ধ" : "সক্রিয়"}</span></td>
                    <td>
                      <span className="admin-row-actions">
                        {banned ? (
                          <button type="button" className="chip" disabled={busy}
                            onClick={() => void act({ action: "unban-user", userId: id }, "নিষেধাজ্ঞা তোলা হয়েছে।")}>নিষেধাজ্ঞা তোলো</button>
                        ) : (
                          <button type="button" className="chip" disabled={busy}
                            onClick={() => { if (window.confirm("এই ব্যবহারকারীকে নিষিদ্ধ করবে?")) void act({ action: "ban-user", userId: id }, "ব্যবহারকারী নিষিদ্ধ করা হয়েছে।"); }}>নিষিদ্ধ করো</button>
                        )}
                        <button type="button" className="chip" disabled={busy}
                          onClick={() => { if (window.confirm("এই ব্যবহারকারীর সব উপহার মুছে ফেলবে? ফেরত আনা যাবে না।")) void act({ action: "delete-user-gifts", userId: id }, "উপহারগুলো মুছে ফেলা হয়েছে।"); }}>সব উপহার মুছো</button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="admin-h2">উপহার</h2>
      {data.gifts.length === 0 ? <p className="empty-note">এখনো কোনো উপহার নেই।</p> : (
        <div className="table-scroll">
          <table className="swiss">
            <thead><tr>
              <th scope="col">লিংক</th><th scope="col">টেমপ্লেট</th><th scope="col">প্রেরক → প্রাপক</th>
              <th scope="col">অবস্থা</th><th scope="col">খুলেছে</th><th scope="col">তারিখ</th><th scope="col">কাজ</th>
            </tr></thead>
            <tbody>
              {data.gifts.map(g => {
                const slug = str(g, "slug", "publicSlug", "public_slug");
                return (
                  <tr key={slug}>
                    <td className="mono"><Link href={`/g/${slug}`} style={{ color: "var(--cobalt)", fontWeight: 700 }}>/g/{slug}</Link></td>
                    <td>{templateName(str(g, "templateSlug", "template_slug"))}</td>
                    <td>{str(g, "senderName", "sender_name")} → {str(g, "recipientName", "recipient_name")}</td>
                    <td><StatusBadge status={str(g, "status") || "active"} /></td>
                    <td>{str(g, "openCount", "open_count") || "0"}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{fmt((g.createdAt ?? g.created_at) as Stamp)}</td>
                    <td>
                      <span className="admin-row-actions">
                        <button type="button" className="chip" disabled={busy}
                          onClick={() => void act({ action: "gift-revoke", slug }, "উপহারের লিংক বন্ধ করা হয়েছে।")}>লিংক বন্ধ</button>
                        <button type="button" className="chip" disabled={busy}
                          onClick={() => { if (window.confirm("উপহারটা পুরোপুরি মুছে ফেলবে?")) void act({ action: "gift-delete", slug }, "উপহার মুছে ফেলা হয়েছে।"); }}>মুছো</button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="admin-h2">রিপোর্টের সারি</h2>
      {data.reports.length === 0 ? <p className="empty-note">কোনো রিপোর্ট নেই। ভালো খবর।</p> : (
        <div className="report-list">
          {data.reports.map(r => {
            const id = str(r, "id");
            const gift = (typeof r.gift === "object" && r.gift !== null ? r.gift : {}) as Row;
            const slug = str(r, "giftSlug", "gift_slug", "slug") || str(gift, "slug", "publicSlug");
            const message = str(r, "message", "body", "content") || str(gift, "message", "body", "content");
            const sender = str(gift, "senderName", "sender_name") || str(r, "senderName");
            const recipient = str(gift, "recipientName", "recipient_name") || str(r, "recipientName");
            return (
              <article key={id} className="report-card">
                <div className="gift-card-head">
                  <div>
                    <p className="gift-card-kicker">{str(r, "status") || "রিপোর্ট"}</p>
                    <h3 className="serif gift-card-name">{str(r, "reason") || "কারণ দেওয়া হয়নি"}</h3>
                  </div>
                  {slug && <Link className="btn ghost btn-sm" href={`/g/${slug}`}>উপহারটা দেখো</Link>}
                </div>
                {str(r, "details") && <p className="report-details">{str(r, "details")}</p>}
                {(sender || recipient || message) && (
                  <div className="report-gift">
                    {(sender || recipient) && <p><strong>{sender}</strong> → <strong>{recipient}</strong></p>}
                    {message && <blockquote>{message}</blockquote>}
                  </div>
                )}
                <p className="report-meta">
                  {slug && <span className="mono">/g/{slug}</span>}
                  {fmt((r.createdAt ?? r.created_at) as Stamp) && <span>{fmt((r.createdAt ?? r.created_at) as Stamp)}</span>}
                  {str(r, "note") && <span>নোট: {str(r, "note")}</span>}
                </p>
                <div className="report-note-row">
                  <label className="sr-only" htmlFor={`report-note-${id}`}>রিপোর্টে নোট</label>
                  <input id={`report-note-${id}`} type="text" placeholder="নিজের জন্য নোট লেখো…"
                    value={notes[id] ?? str(r, "note")}
                    onChange={e => setNotes(n => ({ ...n, [id]: e.target.value }))} />
                  <button type="button" className="btn ghost btn-sm" disabled={busy}
                    onClick={() => void act({ action: "report-note", id, note: notes[id] ?? str(r, "note") }, "নোট সেভ হয়েছে।")}>
                    নোট সেভ
                  </button>
                </div>
                <div className="admin-row-actions" style={{ marginTop: 14 }}>
                  <button type="button" className="chip" disabled={busy}
                    onClick={() => void act({ action: "report-dismiss", id }, "রিপোর্ট বাতিল করা হয়েছে।")}>বাতিল করো</button>
                  <button type="button" className="chip" disabled={busy}
                    onClick={() => void act({ action: "report-revoke", id }, "উপহারের লিংক বন্ধ করা হয়েছে।")}>লিংক বন্ধ করো</button>
                  <button type="button" className="chip" disabled={busy}
                    onClick={() => { if (window.confirm("প্রেরককে নিষিদ্ধ করবে?")) void act({ action: "report-ban", id }, "প্রেরক নিষিদ্ধ করা হয়েছে।"); }}>প্রেরককে নিষিদ্ধ করো</button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <h2 className="admin-h2">অ্যাডমিন পাসওয়ার্ড বদলাও</h2>
      <form className="admin-form admin-password-form" onSubmit={async e => {
        e.preventDefault();
        const ok = await act({ action: "change-password", current, next }, "পাসওয়ার্ড বদলানো হয়েছে।");
        if (ok) { setCurrent(""); setNext(""); }
      }}>
        <label htmlFor="admin-current-password">বর্তমান পাসওয়ার্ড</label>
        <input id="admin-current-password" type="password" autoComplete="current-password" required
          value={current} onChange={e => setCurrent(e.target.value)} />
        <label htmlFor="admin-next-password">নতুন পাসওয়ার্ড</label>
        <input id="admin-next-password" type="password" autoComplete="new-password" required minLength={10}
          value={next} onChange={e => setNext(e.target.value)} />
        <button type="submit" className="btn ink" disabled={busy} style={{ marginTop: 20 }}>পাসওয়ার্ড বদলাও</button>
      </form>
    </div>
  );
}
