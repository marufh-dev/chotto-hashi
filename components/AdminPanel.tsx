"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TEMPLATES } from "@chotto/core";
import type { Settings } from "@/lib/settings";
import { artFor } from "@/lib/art";

/* SaaS-style admin: sidebar views, ?tab= in URL so refresh keeps place. */

type Row = Record<string, unknown>;
type AdminData = { settings: Settings; users: Row[]; gifts: Row[]; reports: Row[]; stats: Row; emailBans?: string[] };
type Tab = "overview" | "content" | "templates" | "users" | "gifts" | "reports" | "theme" | "account";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "ওভারভিউ" }, { id: "content", label: "কনটেন্ট" },
  { id: "templates", label: "টেমপ্লেট" }, { id: "users", label: "ব্যবহারকারী" },
  { id: "gifts", label: "উপহার" }, { id: "reports", label: "রিপোর্ট" },
  { id: "theme", label: "থিম ও সেটিংস" }, { id: "account", label: "অ্যাকাউন্ট" },
];
const str = (r: Row, ...keys: string[]) => {
  for (const k of keys) { const v = r[k]; if (typeof v === "string" && v) return v; if (typeof v === "number") return String(v); }
  return "";
};
const fmt = (v: unknown) => {
  if (v === null || v === undefined || v === "") return "";
  const d = new Date(v as string);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("bn-BD-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });
};
const templateName = (slug: string) => TEMPLATES.find(t => t.slug === slug)?.bn.name ?? slug;
const STATUS_BN: Record<string, string> = {
  active: "চালু", revoked: "বন্ধ", reported: "রিপোর্ট হয়েছে", expired: "মেয়াদ শেষ",
  open: "খোলা", dismissed: "বাতিল", actioned: "ব্যবস্থা নেওয়া হয়েছে",
};
const statusBn = (v: string) => STATUS_BN[v] ?? v;
function Collapsible({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="admin-collapse" open={open}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}
function PrivacyNote() {
  return (
    <p className="privacy-note" role="note">
      গোপনীয়তা: এই প্যানেলে ব্যবহারকারীর বার্তা, ছবি, ভয়েস, উত্তর, পুরো ইমেইল বা পুরো নাম আসে না —
      শুধু হিসাবের তথ্য আর আংশিক ঢাকা পরিচয়। একমাত্র ব্যতিক্রম রিপোর্টের সারি: প্রাপক রিপোর্ট করলে
      সেই উপহারের বার্তা মডারেশনের জন্য দেখা যায়।
    </p>
  );
}
function contrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string) => {
    const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return 0;
    const n = parseInt(m[1], 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [hi, lo] = [lum(hexA), lum(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}
async function api<T = Record<string, unknown>>(url: string, body?: unknown): Promise<{ ok: boolean; data: T }> {
  try {
    const res = await fetch(url, { ...(body === undefined ? {} : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), signal: AbortSignal.timeout(20_000) });
    return { ok: res.ok, data: (await res.json().catch(() => ({}))) as T };
  } catch { return { ok: false, data: {} as T }; }
}
function errText(data: unknown) {
  const d = data as { error?: string };
  if (d?.error === "invalid_settings") return "কোনো ঘরে ভুল আছে — রং (#rrggbb), ইমেইল আর লিংক (https://…) ঠিক করে দাও, লেখা বেশি লম্বা হলেও হবে না।";
  if (d?.error === "invalid_credentials") return "পাসওয়ার্ড ঠিক নেই।";
  return "কিছু একটা গণ্ডগোল হয়েছে। আবার চেষ্টা করো।";
}

function F({ id, label, value, onChange, type, placeholder }: {
  id: string; label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return <div><label htmlFor={id}>{label}</label>
    <input id={id} type={type ?? "text"} value={value} placeholder={placeholder}
      onChange={e => onChange(e.target.value)} /></div>;
}
function TA({ id, label, value, onChange, rows = 3, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string;
}) {
  return <div><label htmlFor={id}>{label}</label>
    <textarea id={id} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
    {hint && <p className="admin-hint">{hint}</p>}</div>;
}
const lines = (items: string[]) => items.join("\n");
const parseLines = (v: string) => v.split("\n").map(s => s.trim()).filter(Boolean);
const pairLines = (items: { q: string; a: string }[]) => items.map(i => `${i.q} | ${i.a}`).join("\n");
const parsePairs = (v: string) => parseLines(v).map(l => {
  const i = l.indexOf("|");
  return i < 0 ? { q: l, a: "" } : { q: l.slice(0, i).trim(), a: l.slice(i + 1).trim() };
});

export function AdminPanel() {
  const [state, setState] = useState<"loading" | "setup" | "login" | "authed">("loading");
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<AdminData | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [userQuery, setUserQuery] = useState("");
  const [giftQuery, setGiftQuery] = useState("");
  const [giftStatus, setGiftStatus] = useState("all");
  const [tplQuery, setTplQuery] = useState("");
  const [confirmNext, setConfirmNext] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const read = () => {
      const t = new URLSearchParams(window.location.search).get("tab") as Tab | null;
      if (t && TABS.some(x => x.id === t)) setTab(t);
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  const goTab = (t: Tab) => {
    setTab(t); setError(""); setNotice("");
    window.history.pushState(null, "", `/admin?tab=${t}`);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const load = useCallback(async () => {
    const r = await api<{ setupNeeded: boolean; authed: boolean; data?: AdminData }>("/api/admin");
    if (!r.ok) { setLoadError(true); setState("login"); return; }
    if (r.data.setupNeeded) { setState("setup"); return; }
    if (!r.data.authed || !r.data.data) { setState("login"); return; }
    const d = r.data.data; const st = (d.settings ?? {}) as Settings; const blank = {} as never;
    setData({ ...d, users: d.users ?? [], gifts: d.gifts ?? [], reports: d.reports ?? [], stats: d.stats ?? {} });
    setSettings({ ...st, header: st.header ?? blank, headerEn: st.headerEn ?? blank,
      footer: st.footer ?? blank, footerEn: st.footerEn ?? blank, pages: st.pages ?? blank,
      colors: st.colors ?? blank, home: st.home ?? { bn: blank, en: blank },
      catalog: st.catalog ?? { bn: blank, en: blank },
      disabledTemplates: st.disabledTemplates ?? [], templateOverrides: st.templateOverrides ?? {} });
    setState("authed");
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function act(body: Row, successMsg?: string, reload = true) {
    setBusy(true); setError(""); setNotice("");
    const r = await api<{ settings?: Settings }>("/api/admin", body);
    setBusy(false);
    if (!r.ok) { setError(errText(r.data)); return false; }
    if (successMsg) setNotice(successMsg);
    if (r.data.settings?.footerEn && r.data.settings?.headerEn) setSettings(r.data.settings);
    if (reload) await load();
    return true;
  }
  const saveSection = (patch: Row, label: string) =>
    act({ action: "settings", settings: patch }, `${label} সেভ হয়েছে — সাইটে এখনই দেখা যাবে।`, false);

  if (state === "loading") return (
    <div className="wrap dash-head">
      <div className="skeleton loading-box" style={{ height: 300 }} role="status">
        <span className="spinner" aria-hidden />অ্যাডমিন প্যানেল লোড হচ্ছে…
      </div>
    </div>
  );
  if (state === "setup" || state === "login") return (
    <div className="wrap dash-head">
      <p className="kicker">ছোট্ট হাসি · ভেতরের পাতা</p>
      <h1>অ্যাডমিন</h1>
      {loadError && (<div role="alert" className="alert" style={{ marginTop: 18 }}>
        <p style={{ margin: "0 0 12px" }}>অ্যাডমিন পাতা লোড করা গেল না — ইন্টারনেট বা সার্ভারের সমস্যা হতে পারে।</p>
        <button type="button" className="btn" onClick={() => { setState("loading"); void load(); }}>আবার চেষ্টা করো</button>
      </div>)}
      <form className="auth-card admin-auth" onSubmit={async e => {
        e.preventDefault();
        if (state === "setup" && password !== confirm) { setError("দুইবার দেওয়া পাসওয়ার্ড মিলছে না।"); return; }
        const ok = await act({ action: state === "setup" ? "setup" : "login", password });
        if (ok) { setPassword(""); setConfirm(""); }
      }}>
        {state === "setup" ? <>
          <h2 className="serif auth-title" style={{ fontSize: "2rem" }}>প্রথমবারের সেটআপ</h2>
          <p className="alert">সতর্কতা: এই পাসওয়ার্ড শুধু মারুফের (Maruf) নিজের জন্য। যে আগে এই পাতায় এসে পাসওয়ার্ড সেট করবে, অ্যাডমিন তার হাতে যাবে — তাই এখনই শক্ত পাসওয়ার্ড দিয়ে সেট করে ফেলো, আর কারো সঙ্গে শেয়ার কোরো না।</p>
        </> : <h2 className="serif auth-title" style={{ fontSize: "2rem" }}>অ্যাডমিন লগিন</h2>}
        <label htmlFor="admin-password">{state === "setup" ? "নতুন অ্যাডমিন পাসওয়ার্ড" : "অ্যাডমিন পাসওয়ার্ড"}</label>
        <span className="password-row">
          <input id="admin-password" type={showPw ? "text" : "password"} autoComplete={state === "setup" ? "new-password" : "current-password"}
            required minLength={state === "setup" ? 10 : undefined} value={password}
            onChange={e => setPassword(e.target.value)} />
          <button type="button" className="chip" aria-pressed={showPw} onClick={() => setShowPw(v => !v)}>
            {showPw ? "লুকাও" : "দেখাও"}
          </button>
        </span>
        {state === "setup" && <>
          <label htmlFor="admin-password-confirm">পাসওয়ার্ডটা আবার দাও</label>
          <input id="admin-password-confirm" type="password" autoComplete="new-password" required
            value={confirm} onChange={e => setConfirm(e.target.value)} />
          <p className="auth-note" style={{ marginTop: 8 }}>কমপক্ষে ১০ অক্ষর। ভুলে গেলে ফেরত আনার উপায় নেই, যত্নে রেখো।</p>
        </>}
        {error && <p role="alert" className="alert" style={{ marginTop: 16 }}>{error}</p>}
        <button type="submit" className="btn auth-submit" disabled={busy}>
          {busy ? "একটু অপেক্ষা…" : state === "setup" ? "পাসওয়ার্ড সেট করো" : "ঢোকো"}
        </button>
      </form>
    </div>
  );
  if (!data || !settings) return null;

  const s = settings;
  const patch = (p: Partial<Settings>) => setSettings(prev => (prev ? { ...prev, ...p } : prev));
  const patchSection = <K extends "header" | "headerEn" | "footer" | "footerEn" | "pages">(key: K, p: Partial<Settings[K]>) =>
    setSettings(prev => (prev ? { ...prev, [key]: { ...prev[key], ...p } } : prev));
  const patchHome = (loc: "bn" | "en", p: Partial<Settings["home"]["bn"]>) =>
    setSettings(prev => (prev ? { ...prev, home: { ...prev.home, [loc]: { ...prev.home[loc], ...p } } } : prev));
  const patchCatalog = (loc: "bn" | "en", p: Partial<Settings["catalog"]["bn"]>) =>
    setSettings(prev => (prev ? { ...prev, catalog: { ...prev.catalog, [loc]: { ...prev.catalog[loc], ...p } } } : prev));

  const stats = data.stats ?? {};
  const statCards: [string, unknown][] = [
    ["মোট ব্যবহারকারী", stats.totalUsers ?? stats.users ?? data.users.length],
    ["মোট উপহার", stats.totalGifts ?? stats.gifts ?? data.gifts.length],
    ["মোট খোলা হয়েছে", stats.totalOpens ?? stats.opens ?? 0],
    ["উত্তর এসেছে", stats.totalReplies ?? stats.replies ?? 0],
    ["খোলা রিপোর্ট", stats.openReports ?? data.reports.filter(r => str(r, "status") === "open").length],
    ["নিষিদ্ধ ব্যবহারকারী", stats.bannedUsers ?? data.users.filter(u => u.banned === true).length],
  ];
  const filteredUsers = data.users.filter(u =>
    `${str(u, "name")} ${str(u, "email")}`.toLowerCase().includes(userQuery.toLowerCase()));
  const filteredGifts = data.gifts.filter(g => {
    const q = giftQuery.toLowerCase();
    const matchQ = !q || `${str(g, "slug")} ${str(g, "status")} ${statusBn(str(g, "status"))} ${templateName(str(g, "templateSlug", "template_slug"))}`.toLowerCase().includes(q);
    const matchS = giftStatus === "all" || (str(g, "status") || "active") === giftStatus;
    return matchQ && matchS;
  });

  const homeEditor = (loc: "bn" | "en", title: string) => {
    const c = s.home[loc];
    return (
      <form id={loc === "bn" ? "content-home" : undefined} className="admin-form admin-anchor" onSubmit={e => { e.preventDefault(); void saveSection({ home: { [loc]: c } }, title); }}>
        <h3 className="admin-h3">{title}</h3>
        <div className="admin-grid-2">
          <F id={`home-${loc}-kicker`} label="কিকার (উপরের ছোট লেখা)" value={c.kicker} onChange={v => patchHome(loc, { kicker: v })} />
          <F id={`home-${loc}-h1`} label="বড় শিরোনাম — প্রথম লাইন" value={c.headline1} onChange={v => patchHome(loc, { headline1: v })} />
          <F id={`home-${loc}-ha1`} label="শিরোনাম — লাল অংশ" value={c.headlineAccent1} onChange={v => patchHome(loc, { headlineAccent1: v })} />
          <F id={`home-${loc}-ha2`} label="শিরোনাম — নীল অংশ" value={c.headlineAccent2} onChange={v => patchHome(loc, { headlineAccent2: v })} />
          <F id={`home-${loc}-cta`} label="প্রধান বাটনের লেখা" value={c.ctaText} onChange={v => patchHome(loc, { ctaText: v })} />
          <F id={`home-${loc}-browse`} label="দ্বিতীয় লিংকের লেখা" value={c.browseText} onChange={v => patchHome(loc, { browseText: v })} />
          <F id={`home-${loc}-pick`} label="টেমপ্লেট অংশের শিরোনাম" value={c.pickHeading} onChange={v => patchHome(loc, { pickHeading: v })} />
          <F id={`home-${loc}-picknote`} label="টেমপ্লেট অংশের নোট" value={c.pickNote} onChange={v => patchHome(loc, { pickNote: v })} />
          <F id={`home-${loc}-how`} label="কীভাবে কাজ করে — শিরোনাম" value={c.howHeading} onChange={v => patchHome(loc, { howHeading: v })} />
          <F id={`home-${loc}-faqh`} label="জিজ্ঞাসা অংশের শিরোনাম" value={c.faqHeading} onChange={v => patchHome(loc, { faqHeading: v })} />
        </div>
        <TA id={`home-${loc}-sub`} label="উপ-শিরোনাম" rows={2} value={c.subtext} onChange={v => patchHome(loc, { subtext: v })} />
        <TA id={`home-${loc}-marquee`} label="মার্কি লেখা" rows={4} hint="প্রতি লাইনে একটা করে।"
          value={lines(c.marqueeItems)} onChange={v => patchHome(loc, { marqueeItems: parseLines(v) })} />
        <TA id={`home-${loc}-stats`} label="পরিসংখ্যান" rows={3} hint="প্রতি লাইনে: সংখ্যা | লেবেল"
          value={c.stats.map(x => `${x.value} | ${x.label}`).join("\n")}
          onChange={v => patchHome(loc, { stats: parsePairs(v).map(p => ({ value: p.q, label: p.a })) })} />
        <TA id={`home-${loc}-steps`} label="ধাপসমূহ" rows={3} hint="প্রতি লাইনে: শিরোনাম | বিবরণ"
          value={c.steps.map(x => `${x.title} | ${x.text}`).join("\n")}
          onChange={v => patchHome(loc, { steps: parsePairs(v).map(p => ({ title: p.q, text: p.a })) })} />
        <TA id={`home-${loc}-faq`} label="হোমের জিজ্ঞাসা প্রিভিউ" rows={4} hint="প্রতি লাইনে: প্রশ্ন | উত্তর"
          value={pairLines(c.faqPreview)} onChange={v => patchHome(loc, { faqPreview: parsePairs(v) })} />
        <button type="submit" className="btn" disabled={busy} style={{ marginTop: 20 }}>সেভ করো</button>
      </form>
    );
  };

  return (
    <div className="wrap dash-head admin-shell">
      <aside className="admin-side">
        <p className="kicker">ছোট্ট হাসি · ভেতরের পাতা</p>
        <h1 className="admin-title">অ্যাডমিন</h1>
        <nav className="admin-nav" aria-label="অ্যাডমিন মেনু">
          {TABS.map(t => (
            <button key={t.id} type="button" className={tab === t.id ? "admin-nav-item active" : "admin-nav-item"}
              aria-current={tab === t.id ? "page" : undefined} onClick={() => goTab(t.id)}>
              {t.label}
              {t.id === "reports" && data.reports.some(r => str(r, "status") === "open") &&
                <span className="admin-nav-badge">{data.reports.filter(r => str(r, "status") === "open").length}</span>}
            </button>
          ))}
        </nav>
        <button type="button" className="btn ghost admin-logout" disabled={busy}
          onClick={async () => { await act({ action: "logout" }, undefined, false); setData(null); setState("login"); }}>
          লগআউট
        </button>
      </aside>

      <section className="admin-main">
        {error && <p role="alert" className="alert">{error}</p>}
        {notice && <p role="status" className="notice">{notice}</p>}

        {tab === "overview" && <>
          <h2 className="admin-h2">এক নজরে</h2>
          <PrivacyNote />
          <div className="stat-grid">
            {statCards.map(([k, v]) => (
              <article key={k} className="stat"><p className="k">{k}</p><p className="v">{String(v)}</p></article>
            ))}
          </div>
          <h3 className="admin-h3">সাম্প্রতিক উপহার</h3>
          {data.gifts.length === 0 ? <p className="empty-note">এখনো কোনো উপহার নেই।</p> : (
            <div className="table-scroll"><table className="swiss admin-cards">
              <thead><tr><th scope="col">আইডি</th><th scope="col">টেমপ্লেট</th><th scope="col">অবস্থা</th><th scope="col">খুলেছে</th><th scope="col">রিপোর্ট</th><th scope="col">তারিখ</th></tr></thead>
              <tbody>{data.gifts.slice(0, 8).map(g => (
                <tr key={str(g, "slug")}>
                  <td className="mono" data-label="আইডি">{str(g, "slug")}</td>
                  <td data-label="টেমপ্লেট">{templateName(str(g, "templateSlug", "template_slug"))}</td>
                  <td data-label="অবস্থা">{statusBn(str(g, "status") || "active")}</td>
                  <td data-label="খুলেছে">{str(g, "openCount") || "0"}</td>
                  <td data-label="রিপোর্ট">{str(g, "reportCount") || "0"}</td>
                  <td data-label="তারিখ" style={{ whiteSpace: "nowrap" }}>{fmt(g.createdAt ?? g.created_at)}</td>
                </tr>))}</tbody>
            </table></div>
          )}
          <h3 className="admin-h3">সাম্প্রতিক রিপোর্ট</h3>
          {data.reports.length === 0 ? <p className="empty-note">কোনো রিপোর্ট নেই। ভালো খবর।</p> : (
            <ul className="admin-recent">{data.reports.slice(0, 5).map(r => (
              <li key={str(r, "id")}><strong>{str(r, "reason") || "কারণ দেওয়া হয়নি"}</strong>
                <span className="mono"> {str(r, "giftSlug", "gift_slug", "slug")}</span>
                <span> · {statusBn(str(r, "status"))} · {fmt(r.createdAt ?? r.created_at)}</span></li>
            ))}</ul>
          )}
        </>}

        {tab === "content" && <>
          <h2 className="admin-h2">কনটেন্ট — সব লেখা এখান থেকে বদলাও</h2>
          <nav className="admin-subnav" aria-label="কনটেন্টের অংশ">
            {[["#content-footer", "ফুটার"], ["#content-header", "হেডার"], ["#content-home", "হোমপেজ"],
              ["#content-catalog", "ক্যাটালগ"], ["#content-pages", "পেজসমূহ: আমাদের কথা · যোগাযোগ · জিজ্ঞাসা · গোপনীয়তা · শর্তাবলি"]]
              .map(([href, label]) => <a key={href} className="chip" href={href}>{label}</a>)}
          </nav>

          <Collapsible title="ফুটার" open><form id="content-footer" className="admin-form admin-anchor" onSubmit={e => { e.preventDefault(); void saveSection({ footer: s.footer, footerEn: s.footerEn }, "ফুটার"); }}>
            <h3 className="admin-h3">ফুটার</h3>
            <div className="admin-grid-2">
              <F id="ft-built" label="Built with লেখা" value={s.footer.builtWithText} onChange={v => patchSection("footer", { builtWithText: v })} />
              <F id="ft-devname" label="ডেভেলপারের নাম" value={s.footer.developerName} onChange={v => patchSection("footer", { developerName: v })} />
              <F id="ft-devurl" label="ডেভেলপারের লিংক (GitHub)" value={s.footer.developerUrl} onChange={v => patchSection("footer", { developerUrl: v })} placeholder="https://github.com/…" />
              <F id="ft-copy" label="কপিরাইট লেখা" value={s.footer.copyrightText} onChange={v => patchSection("footer", { copyrightText: v })} />
              <F id="ft-loc" label="অবস্থানের লেখা" value={s.footer.locationText} onChange={v => patchSection("footer", { locationText: v })} />
              <F id="ft-col1" label="প্রথম কলামের শিরোনাম" value={s.footer.col1Heading} onChange={v => patchSection("footer", { col1Heading: v })} />
              <F id="ft-lgifts" label="লিংক: সব উপহার" value={s.footer.linkGifts} onChange={v => patchSection("footer", { linkGifts: v })} />
              <F id="ft-lmine" label="লিংক: আমার উপহার" value={s.footer.linkMine} onChange={v => patchSection("footer", { linkMine: v })} />
              <F id="ft-labout" label="লিংক: আমাদের কথা" value={s.footer.linkAbout} onChange={v => patchSection("footer", { linkAbout: v })} />
              <F id="ft-lfaq" label="লিংক: জিজ্ঞাসা" value={s.footer.linkFaq} onChange={v => patchSection("footer", { linkFaq: v })} />
              <F id="ft-col2" label="দ্বিতীয় কলামের শিরোনাম" value={s.footer.col2Heading} onChange={v => patchSection("footer", { col2Heading: v })} />
              <F id="ft-lcontact" label="লিংক: যোগাযোগ" value={s.footer.linkContact} onChange={v => patchSection("footer", { linkContact: v })} />
              <F id="ft-lprivacy" label="লিংক: গোপনীয়তা" value={s.footer.linkPrivacy} onChange={v => patchSection("footer", { linkPrivacy: v })} />
              <F id="ft-lterms" label="লিংক: শর্তাবলি" value={s.footer.linkTerms} onChange={v => patchSection("footer", { linkTerms: v })} />
              <F id="ft-lreport" label="লিংক: রিপোর্ট" value={s.footer.linkReport} onChange={v => patchSection("footer", { linkReport: v })} />
              <F id="ft-lenglish" label="লিংক: English" value={s.footer.linkEnglish} onChange={v => patchSection("footer", { linkEnglish: v })} />
            </div>
            <TA id="ft-tagline" label="ফুটারের ট্যাগলাইন" rows={2} value={s.footer.tagline} onChange={v => patchSection("footer", { tagline: v })} />
            <TA id="ft-base" label="ফুটারের নিচের লেখা" rows={2} value={s.footer.baseText} onChange={v => patchSection("footer", { baseText: v })} />
            <h4 className="admin-h3" style={{ marginTop: 22 }}>Footer (English pages)</h4>
            <div className="admin-grid-2">
              <F id="ften-tag" label="Footer tagline (EN)" value={s.footerEn.tagline} onChange={v => patchSection("footerEn", { tagline: v })} />
              <F id="ften-base" label="Footer base text (EN)" value={s.footerEn.baseText} onChange={v => patchSection("footerEn", { baseText: v })} />
              <F id="ften-loc" label="Location (EN)" value={s.footerEn.locationText} onChange={v => patchSection("footerEn", { locationText: v })} />
              <F id="ften-copy" label="Copyright (EN)" value={s.footerEn.copyrightText} onChange={v => patchSection("footerEn", { copyrightText: v })} />
              <F id="ften-col1" label="Column 1 heading (EN)" value={s.footerEn.col1Heading} onChange={v => patchSection("footerEn", { col1Heading: v })} />
              <F id="ften-col2" label="Column 2 heading (EN)" value={s.footerEn.col2Heading} onChange={v => patchSection("footerEn", { col2Heading: v })} />
              <F id="ften-lgifts" label="Link: All gifts (EN)" value={s.footerEn.linkGifts} onChange={v => patchSection("footerEn", { linkGifts: v })} />
              <F id="ften-lmine" label="Link: My gifts (EN)" value={s.footerEn.linkMine} onChange={v => patchSection("footerEn", { linkMine: v })} />
              <F id="ften-labout" label="Link: About (EN)" value={s.footerEn.linkAbout} onChange={v => patchSection("footerEn", { linkAbout: v })} />
              <F id="ften-lfaq" label="Link: FAQ (EN)" value={s.footerEn.linkFaq} onChange={v => patchSection("footerEn", { linkFaq: v })} />
              <F id="ften-lcontact" label="Link: Contact (EN)" value={s.footerEn.linkContact} onChange={v => patchSection("footerEn", { linkContact: v })} />
              <F id="ften-lprivacy" label="Link: Privacy (EN)" value={s.footerEn.linkPrivacy} onChange={v => patchSection("footerEn", { linkPrivacy: v })} />
              <F id="ften-lterms" label="Link: Terms (EN)" value={s.footerEn.linkTerms} onChange={v => patchSection("footerEn", { linkTerms: v })} />
              <F id="ften-lreport" label="Link: Report (EN)" value={s.footerEn.linkReport} onChange={v => patchSection("footerEn", { linkReport: v })} />
              <F id="ften-lbn" label="Link: বাংলা (EN pages)" value={s.footerEn.linkEnglish} onChange={v => patchSection("footerEn", { linkEnglish: v })} />
            </div>
            <p className="admin-hint">কপিরাইটে {"{year}"} লিখলে প্রতি বছর অটো বর্তমান সাল বসবে। সোশ্যাল লিংক থিম ও সেটিংস ট্যাবে।</p>
            <button type="submit" className="btn" disabled={busy} style={{ marginTop: 16 }}>ফুটার সেভ করো</button>
          </form></Collapsible>

          <Collapsible title="হেডার ও নেভিগেশন"><form id="content-header" className="admin-form admin-anchor" onSubmit={e => { e.preventDefault(); void saveSection({ header: s.header, headerEn: s.headerEn, siteName: s.siteName, siteNameEn: s.siteNameEn, tagline: s.tagline }, "হেডার"); }}>
            <h3 className="admin-h3">হেডার ও নেভিগেশন</h3>
            <div className="admin-grid-2">
              <F id="hd-site" label="সাইটের নাম" value={s.siteName} onChange={v => patch({ siteName: v })} />
              <F id="hd-logo" label="লোগোর অক্ষর" value={s.header.logoLetter} onChange={v => patchSection("header", { logoLetter: v })} />
              <F id="hd-navgifts" label="নেভ: সব উপহার" value={s.header.navGifts} onChange={v => patchSection("header", { navGifts: v })} />
              <F id="hd-navmine" label="নেভ: আমার উপহার" value={s.header.navMine} onChange={v => patchSection("header", { navMine: v })} />
              <F id="hd-navfaq" label="নেভ: জিজ্ঞাসা" value={s.header.navFaq} onChange={v => patchSection("header", { navFaq: v })} />
              <F id="hd-cta" label="CTA বাটনের লেখা" value={s.header.ctaText} onChange={v => patchSection("header", { ctaText: v })} />
              <F id="hd-lang" label="ভাষা লিংকের লেখা" value={s.header.langLabel} onChange={v => patchSection("header", { langLabel: v })} />
              <F id="hd-tagline" label="সাইটের ট্যাগলাইন" value={s.tagline} onChange={v => patch({ tagline: v })} />
              <F id="hden-site" label="Site name (English)" value={s.siteNameEn} onChange={v => patch({ siteNameEn: v })} />
              <F id="hden-navgifts" label="Nav: All gifts (EN)" value={s.headerEn.navGifts} onChange={v => patchSection("headerEn", { navGifts: v })} />
              <F id="hden-navmine" label="Nav: My gifts (EN)" value={s.headerEn.navMine} onChange={v => patchSection("headerEn", { navMine: v })} />
              <F id="hden-navfaq" label="Nav: FAQ (EN)" value={s.headerEn.navFaq} onChange={v => patchSection("headerEn", { navFaq: v })} />
              <F id="hden-cta" label="CTA text (EN)" value={s.headerEn.ctaText} onChange={v => patchSection("headerEn", { ctaText: v })} />
              <F id="hden-lang" label="ভাষা লিংক EN পেজে (বাং)" value={s.headerEn.langLabel} onChange={v => patchSection("headerEn", { langLabel: v })} />
            </div>
            <button type="submit" className="btn" disabled={busy} style={{ marginTop: 16 }}>হেডার সেভ করো</button>
          </form></Collapsible>

          <Collapsible title="হোমপেজ (বাংলা)">{homeEditor("bn", "হোমপেজ (বাংলা)")}</Collapsible>
          <Collapsible title="হোমপেজ (English)">{homeEditor("en", "হোমপেজ (English)")}</Collapsible>

          <Collapsible title="ক্যাটালগ পেজ"><form id="content-catalog" className="admin-form admin-anchor" onSubmit={e => { e.preventDefault(); void saveSection({ catalog: s.catalog }, "ক্যাটালগ"); }}>
            <h3 className="admin-h3">ক্যাটালগ পেজ</h3>
            <div className="admin-grid-2">
              <F id="cat-bn-h" label="শিরোনাম (বাংলা)" value={s.catalog.bn.heading} onChange={v => patchCatalog("bn", { heading: v })} />
              <F id="cat-en-h" label="Heading (English)" value={s.catalog.en.heading} onChange={v => patchCatalog("en", { heading: v })} />
              <F id="cat-bn-st" label="স্টিকার লেখা (বাংলা)" value={s.catalog.bn.sticker} onChange={v => patchCatalog("bn", { sticker: v })} />
              <F id="cat-en-st" label="Sticker (English)" value={s.catalog.en.sticker} onChange={v => patchCatalog("en", { sticker: v })} />
              <F id="cat-bn-search" label="খোঁজার ঘরের লেখা (বাংলা)" value={s.catalog.bn.searchPlaceholder} onChange={v => patchCatalog("bn", { searchPlaceholder: v })} />
              <F id="cat-en-search" label="Search placeholder (English)" value={s.catalog.en.searchPlaceholder} onChange={v => patchCatalog("en", { searchPlaceholder: v })} />
            </div>
            <TA id="cat-bn-sub" label="উপ-লেখা (বাংলা, খালি রাখলে দেখাবে না)" rows={2} value={s.catalog.bn.subtext} onChange={v => patchCatalog("bn", { subtext: v })} />
            <TA id="cat-en-sub" label="Subtext (English)" rows={2} value={s.catalog.en.subtext} onChange={v => patchCatalog("en", { subtext: v })} />
            <button type="submit" className="btn" disabled={busy} style={{ marginTop: 16 }}>ক্যাটালগ সেভ করো</button>
          </form></Collapsible>

          <Collapsible title="পেজসমূহ"><form id="content-pages" className="admin-form admin-anchor" onSubmit={e => { e.preventDefault(); void saveSection({ pages: s.pages, contactEmail: s.contactEmail, contactPhone: s.contactPhone, contactAddress: s.contactAddress }, "পেজসমূহ"); }}>
            <h3 className="admin-h3">পেজসমূহ (আমাদের কথা / যোগাযোগ / জিজ্ঞাসা / গোপনীয়তা / শর্তাবলি)</h3>
            <div className="admin-grid-2">
              <F id="pg-about-t" label="আমাদের কথা — শিরোনাম" value={s.pages.aboutTitle} onChange={v => patchSection("pages", { aboutTitle: v })} />
              <F id="pg-contact-t" label="যোগাযোগ — শিরোনাম" value={s.pages.contactTitle} onChange={v => patchSection("pages", { contactTitle: v })} />
              <F id="pg-faq-t" label="জিজ্ঞাসা — শিরোনাম" value={s.pages.faqTitle} onChange={v => patchSection("pages", { faqTitle: v })} />
              <F id="pg-privacy-t" label="গোপনীয়তা — শিরোনাম" value={s.pages.privacyTitle} onChange={v => patchSection("pages", { privacyTitle: v })} />
              <F id="pg-terms-t" label="শর্তাবলি — শিরোনাম" value={s.pages.termsTitle} onChange={v => patchSection("pages", { termsTitle: v })} />
            </div>
            <h4 className="admin-h3" style={{ marginTop: 24 }}>আমাদের কথা পেজ (/about)</h4>
            <TA id="pg-about-b" label="আমাদের কথা — লেখা" rows={5} hint="খালি লাইন দিলে নতুন অনুচ্ছেদ।" value={s.pages.aboutBody} onChange={v => patchSection("pages", { aboutBody: v })} />
            <h4 className="admin-h3" style={{ marginTop: 24 }}>যোগাযোগ পেজ (/contact)</h4>
            <TA id="pg-contact-b" label="যোগাযোগ — লেখা" rows={3} value={s.pages.contactBody} onChange={v => patchSection("pages", { contactBody: v })} />
            <div className="admin-grid-2"><div>
              <F id="pg-contact-email" label="যোগাযোগের ইমেইল (ফুটারেও দেখাবে)" type="email" value={s.contactEmail} onChange={v => patch({ contactEmail: v })} placeholder="hello@yourdomain.com" />
              <p className="admin-hint">এই ঘরটাই যোগাযোগ ইমেইল চালায়। খালি রাখলে সাইটে কোনো ইমেইল দেখাবে না।</p></div>
              <F id="pg-contact-phone" label="যোগাযোগের ফোন" value={s.contactPhone} onChange={v => patch({ contactPhone: v })} placeholder="01XXXXXXXXX" /></div>
            <TA id="pg-contact-address" label="ঠিকানা" rows={2} value={s.contactAddress} onChange={v => patch({ contactAddress: v })} />
            <h4 className="admin-h3" style={{ marginTop: 24 }}>জিজ্ঞাসা পেজ (/faq)</h4>
            <TA id="pg-faq" label="জিজ্ঞাসা — প্রশ্ন ও উত্তর" rows={8} hint="প্রতি লাইনে: প্রশ্ন | উত্তর"
              value={pairLines(s.pages.faqItems)} onChange={v => patchSection("pages", { faqItems: parsePairs(v) })} />
            <h4 className="admin-h3" style={{ marginTop: 24 }}>গোপনীয়তা পেজ (/privacy)</h4>
            <TA id="pg-privacy-b" label="গোপনীয়তা — লেখা" rows={8} value={s.pages.privacyBody} onChange={v => patchSection("pages", { privacyBody: v })} />
            <h4 className="admin-h3" style={{ marginTop: 24 }}>শর্তাবলি পেজ (/terms)</h4>
            <TA id="pg-terms-b" label="শর্তাবলি — লেখা" rows={6} value={s.pages.termsBody} onChange={v => patchSection("pages", { termsBody: v })} />
            <button type="submit" className="btn" disabled={busy} style={{ marginTop: 16 }}>পেজসমূহ সেভ করো</button>
          </form></Collapsible>
        </>}

        {tab === "templates" && <>
          <h2 className="admin-h2">টেমপ্লেট — চালু/বন্ধ, নাম ও বিবরণ</h2>
          <p className="admin-hint">নাম/বিবরণ খালি রাখলে আসলটাই থাকবে। বদলালে ক্যাটালগ, হোম আর টেমপ্লেট পেজে সঙ্গে সঙ্গে দেখা যাবে।</p>
          <div className="admin-tools" style={{ marginTop: 16 }}>
            <input type="search" aria-label="টেমপ্লেট খোঁজো" placeholder="নাম বা স্লাগ দিয়ে টেমপ্লেট খোঁজো…"
              value={tplQuery} onChange={e => setTplQuery(e.target.value)} />
          </div>
          <div className="admin-tpl-list">
            {TEMPLATES.filter(t => !tplQuery || `${t.bn.name} ${t.en.name} ${t.slug}`.toLowerCase().includes(tplQuery.toLowerCase())).map(t => {
              const o = s.templateOverrides[t.slug] ?? { nameBn: "", descBn: "", nameEn: "", descEn: "" };
              const disabled = s.disabledTemplates.includes(t.slug);
              const setO = (p: Partial<typeof o>) => setSettings(prev => prev ? {
                ...prev, templateOverrides: { ...prev.templateOverrides, [t.slug]: { ...o, ...p } },
              } : prev);
              return (
                <form key={t.slug} className={disabled ? "admin-form admin-tpl off" : "admin-form admin-tpl"}
                  onSubmit={e => { e.preventDefault(); void saveSection({ templateOverrides: { [t.slug]: o } }, `“${t.bn.name}”`); }}>
                  <div className="admin-tpl-head">
                    <span className="admin-tpl-head-left">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="admin-tpl-thumb" src={artFor(t.slug)} alt="" loading="lazy" />
                      <span>
                        <strong className="serif">{t.bn.name}</strong>{" "}
                        <span className="mono admin-template-slug">{t.slug}</span><br />
                        <span className={`badge ${disabled ? "badge-off" : "badge-on"}`}>{disabled ? "বন্ধ (Off)" : "চালু (On)"}</span>
                      </span>
                    </span>
                    <button type="button" className={disabled ? "btn btn-sm" : "btn ghost btn-sm"} disabled={busy}
                      aria-pressed={!disabled}
                      onClick={() => void act({ action: "template-toggle", slug: t.slug, disabled: !disabled },
                        disabled ? `“${t.bn.name}” চালু করা হয়েছে।` : `“${t.bn.name}” বন্ধ করা হয়েছে।`, false)}>
                      {disabled ? "চালু করো (On)" : "বন্ধ করো (Off)"}
                    </button>
                  </div>
                  <div className="admin-grid-2">
                    <F id={`tpl-${t.slug}-nbn`} label="নাম (বাংলা)" value={o.nameBn} placeholder={t.bn.name} onChange={v => setO({ nameBn: v })} />
                    <F id={`tpl-${t.slug}-nen`} label="Name (English)" value={o.nameEn} placeholder={t.en.name} onChange={v => setO({ nameEn: v })} />
                    <F id={`tpl-${t.slug}-dbn`} label="বিবরণ (বাংলা)" value={o.descBn} placeholder={t.bn.tagline} onChange={v => setO({ descBn: v })} />
                    <F id={`tpl-${t.slug}-den`} label="Description (English)" value={o.descEn} placeholder={t.en.tagline} onChange={v => setO({ descEn: v })} />
                  </div>
                  <button type="submit" className="btn btn-sm" disabled={busy} style={{ marginTop: 14 }}>সেভ করো</button>
                </form>
              );
            })}
          </div>
        </>}

        {tab === "users" && <>
          <h2 className="admin-h2">ব্যবহারকারী</h2>
          <PrivacyNote />
          <div className="admin-tools">
            <input type="search" aria-label="ব্যবহারকারী খোঁজো" placeholder="ঢাকা নাম বা ঢাকা ইমেইল দিয়ে খোঁজো…"
              value={userQuery} onChange={e => setUserQuery(e.target.value)} />
          </div>
          {filteredUsers.length === 0 ? <p className="empty-note">কোনো ব্যবহারকারী পাওয়া যায়নি।</p> : (
            <div className="table-scroll"><table className="swiss admin-cards">
              <thead><tr><th scope="col">নাম (ঢাকা)</th><th scope="col">ইমেইল (ঢাকা)</th><th scope="col">উপহার</th><th scope="col">যোগ দিয়েছে</th><th scope="col">অবস্থা</th><th scope="col">কাজ</th></tr></thead>
              <tbody>{filteredUsers.map(u => {
                const id = str(u, "id", "userId");
                const banned = u.banned === true || u.disabled === true || str(u, "status") === "banned";
                return (
                  <tr key={id}>
                    <td data-label="নাম (ঢাকা)"><strong>{str(u, "name") || "—"}</strong></td>
                    <td className="mono" data-label="ইমেইল (ঢাকা)">{str(u, "email")}</td>
                    <td data-label="উপহার">{str(u, "giftCount", "gifts", "sentCount") || "0"}</td>
                    <td data-label="যোগ দিয়েছে" style={{ whiteSpace: "nowrap" }}>{fmt(u.createdAt ?? u.created_at)}</td>
                    <td data-label="অবস্থা"><span className={`badge ${banned ? "badge-verm" : "badge-cobalt"}`}>{banned ? "নিষিদ্ধ" : "সক্রিয়"}</span></td>
                    <td data-label="কাজ"><span className="admin-row-actions">
                      {banned
                        ? <button type="button" className="chip" disabled={busy} onClick={() => void act({ action: "unban-user", userId: id }, "নিষেধাজ্ঞা তোলা হয়েছে।")}>নিষেধাজ্ঞা তোলো</button>
                        : <button type="button" className="chip danger" disabled={busy} onClick={() => { if (window.confirm("এই ব্যবহারকারীকে নিষিদ্ধ করবে?")) void act({ action: "ban-user", userId: id }, "ব্যবহারকারী নিষিদ্ধ করা হয়েছে।"); }}>নিষিদ্ধ করো</button>}
                      <button type="button" className="chip danger" disabled={busy}
                        onClick={() => { if (window.confirm("এই ব্যবহারকারীর সব উপহার মুছে ফেলবে? ফেরত আনা যাবে না।")) void act({ action: "delete-user-gifts", userId: id }, "উপহারগুলো মুছে ফেলা হয়েছে।"); }}>সব উপহার মুছো</button>
                      <button type="button" className="chip danger" disabled={busy}
                        onClick={() => { if (window.confirm("অ্যাকাউন্টটাই মুছে ফেলবে? উপহারসহ সব যাবে, ফেরত আনা যাবে না।")) void act({ action: "delete-user", userId: id }, "অ্যাকাউন্ট মুছে ফেলা হয়েছে।"); }}>অ্যাকাউন্ট মুছো</button>
                    </span></td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          )}
        </>}

        {tab === "users" && (data.emailBans?.length ?? 0) > 0 && (
          <>
            <h3 className="admin-h3">নিষিদ্ধ ইমেইল (ঢাকা)</h3>
            <ul className="admin-recent">{data.emailBans!.map(e => <li key={e} className="mono">{e}</li>)}</ul>
          </>
        )}

        {tab === "gifts" && <>
          <h2 className="admin-h2">উপহার</h2>
          <PrivacyNote />
          <div className="admin-tools">
            <input type="search" aria-label="উপহার খোঁজো" placeholder="আইডি, টেমপ্লেট বা অবস্থা দিয়ে খোঁজো…"
              value={giftQuery} onChange={e => setGiftQuery(e.target.value)} />
            <select aria-label="অবস্থা অনুযায়ী" value={giftStatus} onChange={e => setGiftStatus(e.target.value)}>
              <option value="all">সব অবস্থা</option><option value="active">চালু</option>
              <option value="revoked">বন্ধ</option><option value="reported">রিপোর্ট হয়েছে</option><option value="expired">মেয়াদ শেষ</option>
            </select>
          </div>
          {filteredGifts.length === 0 ? <p className="empty-note">কোনো উপহার পাওয়া যায়নি।</p> : (
            <div className="table-scroll"><table className="swiss admin-cards">
              <thead><tr><th scope="col">আইডি</th><th scope="col">টেমপ্লেট</th><th scope="col">প্রেরক</th><th scope="col">অবস্থা</th><th scope="col">খুলেছে</th><th scope="col">রিপোর্ট</th><th scope="col">মিডিয়া</th><th scope="col">তারিখ</th><th scope="col">কাজ</th></tr></thead>
              <tbody>{filteredGifts.map(g => {
                const slug = str(g, "slug", "publicSlug", "public_slug");
                return (
                  <tr key={slug}>
                    <td className="mono" data-label="আইডি">{slug}</td>
                    <td data-label="টেমপ্লেট">{templateName(str(g, "templateSlug", "template_slug"))}</td>
                    <td data-label="প্রেরক">{str(g, "senderKind") === "account" ? "অ্যাকাউন্ট" : "অতিথি"}</td>
                    <td data-label="অবস্থা"><span className="badge badge-cobalt">{statusBn(str(g, "status") || "active")}</span></td>
                    <td data-label="খুলেছে">{str(g, "openCount", "open_count") || "0"}</td>
                    <td data-label="রিপোর্ট">{str(g, "reportCount") || "0"}</td>
                    <td data-label="মিডিয়া">{[g.hasPhoto ? "ছবি" : "", g.hasVoice ? "ভয়েস" : ""].filter(Boolean).join(" + ") || "—"}</td>
                    <td data-label="তারিখ" style={{ whiteSpace: "nowrap" }}>{fmt(g.createdAt ?? g.created_at)}</td>
                    <td data-label="কাজ"><span className="admin-row-actions">
                      <button type="button" className="chip danger" disabled={busy} onClick={() => void act({ action: "gift-revoke", slug }, "উপহারের লিংক বন্ধ করা হয়েছে।")}>লিংক বন্ধ</button>
                      <button type="button" className="chip danger" disabled={busy}
                        onClick={() => { if (window.confirm("উপহারটা পুরোপুরি মুছে ফেলবে?")) void act({ action: "gift-delete", slug }, "উপহার মুছে ফেলা হয়েছে।"); }}>মুছো</button>
                    </span></td>
                  </tr>
                );
              })}</tbody>
            </table></div>
          )}
        </>}

        {tab === "reports" && <>
          <h2 className="admin-h2">রিপোর্টের সারি</h2>
          <p className="privacy-note" role="note">
            মডারেশন ব্যতিক্রম: এখানে শুধু রিপোর্ট করা উপহারের বার্তা দেখা যায়, ব্যবস্থা নেওয়ার জন্য।
            নাম ঢাকা থাকে। রিপোর্ট ছাড়া কোনো উপহারের ভেতরের লেখা অ্যাডমিন দেখতে পারে না।
          </p>
          {data.reports.length === 0 ? <p className="empty-note">কোনো রিপোর্ট নেই। ভালো খবর।</p> : (
            <div className="report-list">{data.reports.map(r => {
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
                      <p className="gift-card-kicker">মডারেশন · {statusBn(str(r, "status") || "open")}</p>
                      <h3 className="serif gift-card-name">{str(r, "reason") || "কারণ দেওয়া হয়নি"}</h3>
                    </div>
                    {slug && <span className="mono">{slug}</span>}
                  </div>
                  {str(r, "details") && <p className="report-details">{str(r, "details")}</p>}
                  {(sender || recipient || message) && (
                    <div className="report-gift">
                      {(sender || recipient) && <p><strong>{sender}</strong> → <strong>{recipient}</strong></p>}
                      {message && <blockquote>{message}</blockquote>}
                    </div>
                  )}
                  <p className="report-meta">
                    {slug && <span className="mono">{slug}</span>}
                    {fmt(r.createdAt ?? r.created_at) && <span>{fmt(r.createdAt ?? r.created_at)}</span>}
                    {str(r, "note") && <span>নোট: {str(r, "note")}</span>}
                  </p>
                  <div className="report-note-row">
                    <label className="sr-only" htmlFor={`report-note-${id}`}>রিপোর্টে নোট</label>
                    <input id={`report-note-${id}`} type="text" placeholder="নিজের জন্য নোট লেখো…"
                      value={notes[id] ?? str(r, "note")} onChange={e => setNotes(n => ({ ...n, [id]: e.target.value }))} />
                    <button type="button" className="btn ghost btn-sm" disabled={busy}
                      onClick={() => void act({ action: "report-note", id, note: notes[id] ?? str(r, "note") }, "নোট সেভ হয়েছে।")}>নোট সেভ</button>
                  </div>
                  <div className="admin-row-actions" style={{ marginTop: 14 }}>
                    <button type="button" className="chip" disabled={busy} onClick={() => void act({ action: "report-dismiss", id }, "রিপোর্ট বাতিল করা হয়েছে।")}>বাতিল করো</button>
                    <button type="button" className="chip danger" disabled={busy} onClick={() => void act({ action: "report-revoke", id }, "উপহারের লিংক বন্ধ করা হয়েছে।")}>লিংক বন্ধ করো</button>
                    <button type="button" className="chip danger" disabled={busy}
                      onClick={() => { if (window.confirm("প্রেরককে নিষিদ্ধ করবে?")) void act({ action: "report-ban", id }, "প্রেরক নিষিদ্ধ করা হয়েছে।"); }}>প্রেরককে নিষিদ্ধ করো</button>
                  </div>
                </article>
              );
            })}</div>
          )}
        </>}

        {tab === "theme" && <>
          <h2 className="admin-h2">থিম ও সেটিংস</h2>
          <p className="admin-hint" style={{ marginBottom: 18 }}>
            এখানে রং, ঘোষণা, মেইনটেন্যান্স আর যোগাযোগের তথ্য। ফুটারের লেখা/লিংক বদলাতে
            কনটেন্ট ট্যাবের ফুটার অংশ ব্যবহার করো — যোগাযোগ ইমেইল দুই জায়গাতেই একই ঘর।
          </p>
          <form className="admin-form" onSubmit={e => {
            e.preventDefault();
            void saveSection({
              announcement: s.announcement, contactEmail: s.contactEmail, contactPhone: s.contactPhone,
              contactAddress: s.contactAddress, colors: s.colors, maintenance: s.maintenance,
              footer: { socialFacebook: s.footer.socialFacebook, socialInstagram: s.footer.socialInstagram, socialYoutube: s.footer.socialYoutube },
            }, "থিম ও সেটিংস");
          }}>
            <div className="admin-grid-2">
              <div>
                <F id="th-email" label="যোগাযোগের ইমেইল (ফুটার + যোগাযোগ পেজে দেখাবে)" type="email" value={s.contactEmail} onChange={v => patch({ contactEmail: v })} placeholder="hello@yourdomain.com" />
                <p className="admin-hint">এই ঘরটাই সাইটের যোগাযোগ ইমেইল চালায়। খালি রাখলে ফুটার/যোগাযোগ পেজে কোনো ইমেইল দেখাবে না; আসল ইমেইল বসিয়ে সেভ করলেই দেখাবে।</p>
              </div>
              <F id="th-phone" label="যোগাযোগের ফোন" value={s.contactPhone} onChange={v => patch({ contactPhone: v })} placeholder="01XXXXXXXXX" />
              <F id="th-fb" label="Facebook লিংক" value={s.footer.socialFacebook} onChange={v => patchSection("footer", { socialFacebook: v })} placeholder="https://facebook.com/…" />
              <F id="th-ig" label="Instagram লিংক" value={s.footer.socialInstagram} onChange={v => patchSection("footer", { socialInstagram: v })} placeholder="https://instagram.com/…" />
              <F id="th-yt" label="YouTube লিংক" value={s.footer.socialYoutube} onChange={v => patchSection("footer", { socialYoutube: v })} placeholder="https://youtube.com/…" />
            </div>
            <TA id="th-address" label="ঠিকানা" rows={2} value={s.contactAddress} onChange={v => patch({ contactAddress: v })} />
            <F id="th-ann" label="ঘোষণা বার (খালি রাখলে দেখাবে না)" value={s.announcement} onChange={v => patch({ announcement: v })} placeholder="যেমন: ঈদের জন্য নতুন কার্ড এসেছে" />
            <fieldset className="admin-fieldset">
              <legend>রং</legend>
              <div className="admin-colors">
                {([["primary", "প্রধান রং (ভারমিলিয়ন)"], ["accent", "দ্বিতীয় রং (কোবাল্ট)"], ["marigold", "গাঁদা রং"]] as const).map(([key, label]) => (
                  <div key={key} className="admin-color">
                    <label htmlFor={`th-color-${key}`}>{label}</label>
                    <span className="admin-color-row">
                      <input id={`th-color-${key}`} type="color" value={s.colors[key]} aria-label={`${label} বেছে নাও`}
                        onChange={e => patch({ colors: { ...s.colors, [key]: e.target.value } })} />
                      <input type="text" className="mono" value={s.colors[key]} aria-label={`${label} হেক্স কোড`} pattern="#[0-9a-fA-F]{6}"
                        onChange={e => patch({ colors: { ...s.colors, [key]: e.target.value } })} />
                    </span>
                  </div>
                ))}
              </div>
            </fieldset>
            <label className="admin-check" htmlFor="th-maintenance">
              <input id="th-maintenance" type="checkbox" checked={s.maintenance}
                onChange={e => patch({ maintenance: e.target.checked })} />
              <span>মেইনটেন্যান্স মোড — চালু থাকলে ভিজিটররা সাইটের বদলে অপেক্ষার বার্তা দেখবে (অ্যাডমিন পাতা খোলা থাকবে)</span>
            </label>
            <h3 className="admin-h3" style={{ marginTop: 26 }}>রঙের প্রিভিউ</h3>
            <div className="theme-preview" aria-label="রঙের প্রিভিউ">
              <span style={{ background: s.colors.primary, color: "#fff" }}>প্রধান</span>
              <span style={{ background: s.colors.accent, color: "#fff" }}>দ্বিতীয়</span>
              <span style={{ background: s.colors.marigold, color: "#17130e" }}>গাঁদা</span>
            </div>
            <p className="admin-hint">
              কনট্রাস্ট (সাদা লেখার বিপরীতে): প্রধান {contrastRatio(s.colors.primary, "#ffffff").toFixed(1)}:1 ·
              দ্বিতীয় {contrastRatio(s.colors.accent, "#ffffff").toFixed(1)}:1
              {(contrastRatio(s.colors.primary, "#ffffff") < 4.5 || contrastRatio(s.colors.accent, "#ffffff") < 4.5)
                ? " — সতর্কতা: 4.5:1-এর কম হলে ছোট লেখা পড়তে কষ্ট হবে।" : " — ঠিক আছে (4.5:1 বা বেশি)।"}
            </p>
            <p style={{ marginTop: 14 }}>
              <button type="button" className="btn ghost" disabled={busy}
                onClick={() => patch({ colors: { primary: "#e23a1e", accent: "#1d3fae", marigold: "#f2a007" } })}>
                আসল রঙে ফিরে যাও
              </button>
            </p>
            <button type="submit" className="btn" disabled={busy} style={{ marginTop: 20 }}>সেভ করো</button>
          </form>
        </>}

        {tab === "account" && <>
          <h2 className="admin-h2">অ্যাকাউন্ট</h2>
          <form className="admin-form admin-password-form" onSubmit={async e => {
            e.preventDefault();
            if (next !== confirmNext) { setError("দুইবার দেওয়া নতুন পাসওয়ার্ড মিলছে না।"); return; }
            const ok = await act({ action: "change-password", current, next }, "পাসওয়ার্ড বদলানো হয়েছে।", false);
            if (ok) { setCurrent(""); setNext(""); setConfirmNext(""); }
          }}>
            <h3 className="admin-h3">অ্যাডমিন পাসওয়ার্ড বদলাও</h3>
            <label htmlFor="admin-current-password">বর্তমান পাসওয়ার্ড</label>
            <span className="password-row">
              <input id="admin-current-password" type={showPw ? "text" : "password"} autoComplete="current-password" required
                value={current} onChange={e => setCurrent(e.target.value)} />
              <button type="button" className="chip" aria-pressed={showPw} onClick={() => setShowPw(v => !v)}>
                {showPw ? "লুকাও" : "দেখাও"}
              </button>
            </span>
            <label htmlFor="admin-next-password">নতুন পাসওয়ার্ড</label>
            <input id="admin-next-password" type={showPw ? "text" : "password"} autoComplete="new-password" required minLength={10}
              value={next} onChange={e => setNext(e.target.value)} />
            {next && (() => {
              const score = Math.min(4,
                (next.length >= 10 ? 1 : 0) + (next.length >= 14 ? 1 : 0) +
                (/[A-Z]/.test(next) && /[a-z]/.test(next) ? 1 : 0) +
                (/\d/.test(next) && /[^A-Za-z0-9]/.test(next) ? 1 : 0));
              return (<>
                <div className={`strength${score >= 3 ? " good" : ""}`} aria-hidden>
                  <i style={{ width: `${(score + 1) * 20}%` }} />
                </div>
                <p className="admin-hint">শক্তি: {["খুব দুর্বল", "দুর্বল", "মোটামুটি", "ভালো", "শক্তিশালী"][score]} — কমপক্ষে ১০ অক্ষর, বড়-ছোট হাতের অক্ষর, সংখ্যা আর চিহ্ন মেশাও।</p>
              </>);
            })()}
            <label htmlFor="admin-confirm-password">নতুন পাসওয়ার্ড আবার দাও</label>
            <input id="admin-confirm-password" type={showPw ? "text" : "password"} autoComplete="new-password" required minLength={10}
              value={confirmNext} onChange={e => setConfirmNext(e.target.value)} />
            {confirmNext && confirmNext !== next && <p role="alert" className="alert">দুইবার দেওয়া পাসওয়ার্ড মিলছে না।</p>}
            <button type="submit" className="btn ink" disabled={busy} style={{ marginTop: 20 }}>পাসওয়ার্ড বদলাও</button>
          </form>
        </>}
      </section>
    </div>
  );
}
