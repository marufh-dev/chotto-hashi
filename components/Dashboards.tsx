"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { templateBySlug } from "@chotto/core";

type Locale = "bn" | "en";
const EVENT_LABELS: Record<Locale, Record<string, string>> = {
  bn: {
    opened: "খুলেছে", completed: "পুরোটা পড়েছে", replied: "উত্তর দিয়েছে",
    reacted: "সাড়া দিয়েছে", condition: "শর্ত দিয়েছে", claimed: "অ্যাকাউন্টে নিয়েছে",
    coupon_redeemed: "কুপন ছিঁড়েছে", contract_accepted: "চুক্তি মেনেছে",
    choice: "বেছে নিয়েছে", no_attempt: "না বলার চেষ্টা",
  },
  en: {
    opened: "Opened", completed: "Read fully", replied: "Replied",
    reacted: "Reacted", condition: "Chose a condition", claimed: "Claimed to account",
    coupon_redeemed: "Redeemed a coupon", contract_accepted: "Accepted the contract",
    choice: "Made a choice", no_attempt: "Tried to say no",
  },
};
const STR = {
  bn: {
    loading: "লোড হচ্ছে…", manageKicker: "ম্যানেজ ড্যাশবোর্ড",
    badLink: "এই ম্যানেজ লিংকটা ঠিক নেই।", deleted: "উপহারটা মুছে ফেলা হয়েছে।",
    makeNew: "নতুন উপহার বানাও", giftOf: (n: string) => `${n}-এর উপহার`,
    opened: "খুলেছে", noAttempts: "না বলার চেষ্টা", responses: "সাড়া", status: "অবস্থা",
    statusNames: { active: "চালু", revoked: "বন্ধ", reported: "রিপোর্ট হয়েছে", expired: "মেয়াদ শেষ" } as Record<string, string>,
    privateLink: "প্রাইভেট লিংক:", responsesTitle: "সাড়া আর উত্তর",
    noneYet: "এখনো কেউ খোলেনি। লিংকটা পাঠিয়ে দাও।",
    colNo: "নং", colType: "ধরন", colTime: "সময়", colMessage: "বার্তা",
    extend: "মেয়াদ বাড়াও", revoke: "লিংক বন্ধ করো", restore: "আবার চালু করো",
    delete: "মুছে ফেলো", confirmDelete: "সত্যিই মুছে ফেলবে?",
    deviceKicker: "এই ডিভাইসে সেভ করা", myGifts: "আমার উপহার",
    accountHint: "অ্যাকাউন্ট থাকলে পাঠানো-পাওয়া সব উপহার আর নোটিফিকেশন এক জায়গায় পাবে:",
    myAccount: "আমার অ্যাকাউন্ট", noneDevice: "এখনো কোনো উপহার বানাওনি এই ডিভাইসে।",
    makeFirst: "প্রথমটা বানাও", recipient: "প্রাপক", template: "টেমপ্লেট",
    date: "তারিখ", actions: "কাজ", view: "দেখো", manage: "ম্যানেজ",
  },
  en: {
    loading: "Loading…", manageKicker: "Manage dashboard",
    badLink: "This manage link is not valid.", deleted: "The gift has been deleted.",
    makeNew: "Make a new gift", giftOf: (n: string) => `Gift for ${n}`,
    opened: "Times opened", noAttempts: "No attempts", responses: "Responses", status: "Status",
    statusNames: { active: "Active", revoked: "Turned off", reported: "Reported", expired: "Expired" } as Record<string, string>,
    privateLink: "Private link:", responsesTitle: "Responses and replies",
    noneYet: "Nobody has opened it yet. Send the link.",
    colNo: "No.", colType: "Type", colTime: "Time", colMessage: "Message",
    extend: "Extend expiry", revoke: "Turn link off", restore: "Turn back on",
    delete: "Delete", confirmDelete: "Really delete it?",
    deviceKicker: "Saved on this device", myGifts: "My gifts",
    accountHint: "With an account, sent and received gifts and notifications live in one place:",
    myAccount: "My account", noneDevice: "You have not made any gifts on this device yet.",
    makeFirst: "Make your first", recipient: "Recipient", template: "Template",
    date: "Date", actions: "Actions", view: "View", manage: "Manage",
  },
} as const;
// Latin digits for dates/times in both locales.
const fmtDateTime = (v: number, locale: Locale) =>
  new Date(v).toLocaleString(locale === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
const fmtDate = (v: number, locale: Locale) =>
  new Date(v).toLocaleDateString(locale === "bn" ? "bn-BD-u-nu-latn" : "en-GB", { dateStyle: "medium" });

export function Manage({ token, locale = "bn" }: { token: string; locale?: Locale }) {
  const t = STR[locale];
  const prefix = locale === "en" ? "/en" : "";
  const [data, setData] = useState<{ gift: Record<string, unknown>; events: { id: string; type: string; payload: Record<string, string>; createdAt: number }[] } | null>(null);
  const [error, setError] = useState("");
  async function load() {
    const res = await fetch(`/api/manage/${token}`);
    if (!res.ok) { setError(t.badLink); return; }
    setData(await res.json());
  }
  useEffect(() => { void load(); }, [token]);
  async function act(action: string) {
    await fetch(`/api/manage/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    if (action === "delete") setError(t.deleted); else void load();
  }
  if (error) return (
    <div className="wrap dash-head">
      <p className="kicker">{t.manageKicker}</p>
      <h1>{error}</h1>
      <p style={{ marginTop: 24 }}><Link className="btn" href={`${prefix}/gifts`}>{t.makeNew}</Link></p>
    </div>
  );
  if (!data) return (
    <div className="wrap dash-head">
      <div className="skeleton loading-box" style={{ height: 280 }} role="status">
        <span className="spinner" aria-hidden />{t.loading}
      </div>
    </div>
  );
  const g = data.gift;
  const statusLabel = t.statusNames[String(g.status)] ?? String(g.status);
  return (
    <div className="wrap dash-head">
      <p className="kicker">{t.manageKicker}</p>
      <h1>{t.giftOf(String(g.recipientName))}</h1>
      <div className="stat-grid">
        {[[t.opened, g.openCount], [t.noAttempts, g.noAttempts], [t.responses, data.events.length], [t.status, statusLabel]].map(([k, v]) => (
          <article key={String(k)} className="stat">
            <p className="k">{String(k)}</p>
            <p className="v">{String(v)}</p>
          </article>
        ))}
      </div>
      <p style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
        {t.privateLink}{" "}
        <a className="mono" href={`${prefix}/g/${String(g.publicSlug)}`} style={{ color: "var(--cobalt)" }}>
          {prefix}/g/{String(g.publicSlug)}
        </a>
      </p>
      <h2 style={{ fontSize: "clamp(1.7rem,4vw,2.3rem)", margin: "34px 0 16px" }}>{t.responsesTitle}</h2>
      {data.events.length === 0
        ? <p className="empty-note">{t.noneYet}</p>
        : (
          <div className="table-scroll">
            <table className="swiss responsive-cards">
              <thead>
                <tr><th scope="col">{t.colNo}</th><th scope="col">{t.colType}</th><th scope="col">{t.colTime}</th><th scope="col">{t.colMessage}</th></tr>
              </thead>
              <tbody>
                {data.events.map((e, i) => (
                  <tr key={e.id}>
                    <td className="num" data-label={t.colNo}>{i + 1}</td>
                    <td data-label={t.colType}><strong>{EVENT_LABELS[locale][e.type] ?? e.type}</strong></td>
                    <td data-label={t.colTime} style={{ whiteSpace: "nowrap" }}>{fmtDateTime(e.createdAt, locale)}</td>
                    <td data-label={t.colMessage}>{Object.values(e.payload).join(" ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <div className="dash-actions">
        <button className="btn ghost" onClick={() => void act("extend")}>{t.extend}</button>
        <button className="btn ghost" onClick={() => void act(g.status === "active" ? "revoke" : "restore")}>
          {g.status === "active" ? t.revoke : t.restore}
        </button>
        <button className="btn" onClick={() => { if (window.confirm(t.confirmDelete)) void act("delete"); }}>{t.delete}</button>
      </div>
    </div>
  );
}

export function MyGifts({ locale = "bn" }: { locale?: Locale }) {
  const t = STR[locale];
  const prefix = locale === "en" ? "/en" : "";
  const [items, setItems] = useState<{ slug: string; manageToken: string; template: string; recipient: string; at: number }[] | null>(null);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem("ch-my-gifts") ?? "[]")); }
    catch { setItems([]); }
  }, []);
  return (
    <div className="wrap dash-head">
      <p className="kicker">{t.deviceKicker}</p>
      <h1>{t.myGifts}</h1>
      <p style={{ marginTop: 16, fontWeight: 600 }}>
        {t.accountHint}{" "}
        <Link className="link-under" href={`${prefix}/dashboard`}>{t.myAccount}</Link>
      </p>
      {items === null && (
        <div className="skeleton loading-box" style={{ height: 160, marginTop: 28 }} role="status">
          <span className="spinner" aria-hidden />{t.loading}
        </div>
      )}
      {items !== null && items.length === 0 && (
        <>
          <p className="empty-note" style={{ margin: "26px 0" }}>{t.noneDevice}</p>
          <Link className="btn" href={`${prefix}/gifts`}>{t.makeFirst}</Link>
        </>
      )}
      {items !== null && items.length > 0 && (
        <div className="table-scroll" style={{ marginTop: 28 }}>
          <table className="swiss responsive-cards">
            <thead>
              <tr>
                <th scope="col">{t.colNo}</th><th scope="col">{t.recipient}</th><th scope="col">{t.template}</th>
                <th scope="col">{t.date}</th><th scope="col">{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i, idx) => (
                <tr key={i.slug}>
                  <td className="num" data-label={t.colNo}>{idx + 1}</td>
                  <td data-label={t.recipient}><strong className="serif" style={{ fontSize: "1.22rem", fontWeight: 900 }}>{i.recipient}</strong></td>
                  <td data-label={t.template}>{templateBySlug(i.template)?.[locale].name ?? i.template}</td>
                  <td data-label={t.date} style={{ whiteSpace: "nowrap" }}>{fmtDate(i.at, locale)}</td>
                  <td data-label={t.actions}>
                    <span style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <Link className="btn ghost" style={{ padding: "7px 16px", minHeight: 44 }} href={`${prefix}/g/${i.slug}`}>{t.view}</Link>
                      <Link className="btn" style={{ padding: "7px 16px", minHeight: 44 }} href={`${prefix}/manage/${i.manageToken}`}>{t.manage}</Link>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
