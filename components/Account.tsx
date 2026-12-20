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
export function AuthNav({ locale = "bn" }: { locale?: "bn" | "en" }) {
  const en = locale === "en";
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const router = useRouter();
  useEffect(() => {
    void api<{ user: User | null }>("/api/auth/me").then(r => setUser(r.ok ? r.data.user : null));
  }, []);
  // Reserve the exact login-link box while /api/auth/me resolves: no pop-in.
  if (user === undefined) return <span className="auth-nav-slot keep" aria-hidden>{en ? "Log in" : "লগিন"}</span>;
  if (!user) return <Link className="keep" href="/login">{en ? "Log in" : "লগিন"}</Link>;
  return (
    <>
      <Link className="keep" href="/dashboard">{en ? "My account" : "আমার অ্যাকাউন্ট"}</Link>
      <button type="button" className="auth-logout keep" onClick={async () => {
        await api("/api/auth/logout", {});
        setUser(null);
        router.refresh();
      }}>{en ? "Log out" : "লগআউট"}</button>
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
