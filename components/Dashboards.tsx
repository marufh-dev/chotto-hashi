"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (n: number) => String(n).padStart(2, "0").replace(/\d/g, d => BN_DIGITS[Number(d)]);

export function Manage({ token }: { token: string }) {
  const [data, setData] = useState<{ gift: Record<string, unknown>; events: { id: string; type: string; payload: Record<string, string>; createdAt: number }[] } | null>(null);
  const [error, setError] = useState("");
  async function load() {
    const res = await fetch(`/api/manage/${token}`);
    if (!res.ok) { setError("এই ম্যানেজ লিংকটা ঠিক নেই।"); return; }
    setData(await res.json());
  }
  useEffect(() => { void load(); }, [token]);
  async function act(action: string) {
    await fetch(`/api/manage/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    if (action === "delete") setError("উপহারটা মুছে ফেলা হয়েছে।"); else void load();
  }
  if (error) return (
    <div className="wrap dash-head">
      <p className="kicker">ম্যানেজ ড্যাশবোর্ড</p>
      <h1>{error}</h1>
      <p style={{ marginTop: 24 }}><Link className="btn" href="/gifts">নতুন উপহার বানাও</Link></p>
    </div>
  );
  if (!data) return <div className="wrap dash-head"><div className="skeleton" style={{ height: 280 }} /></div>;
  const g = data.gift;
  return (
    <div className="wrap dash-head">
      <p className="kicker">ম্যানেজ ড্যাশবোর্ড</p>
      <h1>{String(g.recipientName)}-এর উপহার</h1>
      <div className="stat-grid">
        {[["খুলেছে", g.openCount], ["না বলার চেষ্টা", g.noAttempts], ["সাড়া", data.events.length], ["অবস্থা", g.status]].map(([k, v]) => (
          <article key={String(k)} className="stat">
            <p className="k">{String(k)}</p>
            <p className="v">{String(v)}</p>
          </article>
        ))}
      </div>
      <p style={{ fontWeight: 600 }}>
        প্রাইভেট লিংক:{" "}
        <a className="mono" href={`/g/${String(g.publicSlug)}`} style={{ color: "var(--cobalt)" }}>
          /g/{String(g.publicSlug)}
        </a>
      </p>
      <h2 style={{ fontSize: "clamp(1.7rem,4vw,2.3rem)", margin: "34px 0 16px" }}>সাড়া আর উত্তর</h2>
      {data.events.length === 0
        ? <p className="empty-note">এখনো কেউ খোলেনি। লিংকটা পাঠিয়ে দাও।</p>
        : (
          <div className="table-scroll">
            <table className="swiss">
              <thead>
                <tr><th scope="col">নং</th><th scope="col">ধরন</th><th scope="col">সময়</th><th scope="col">বার্তা</th></tr>
              </thead>
              <tbody>
                {data.events.map((e, i) => (
                  <tr key={e.id}>
                    <td className="num">{num(i + 1)}</td>
                    <td><strong>{e.type}</strong></td>
                    <td style={{ whiteSpace: "nowrap" }}>{new Date(e.createdAt).toLocaleString("bn-BD")}</td>
                    <td>{Object.values(e.payload).join(" ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      <div className="dash-actions">
        <button className="btn ghost" onClick={() => void act("extend")}>মেয়াদ বাড়াও</button>
        <button className="btn ghost" onClick={() => void act(g.status === "active" ? "revoke" : "restore")}>
          {g.status === "active" ? "লিংক বন্ধ করো" : "আবার চালু করো"}
        </button>
        <button className="btn" onClick={() => { if (window.confirm("সত্যিই মুছে ফেলবে?")) void act("delete"); }}>মুছে ফেলো</button>
      </div>
    </div>
  );
}

export function MyGifts() {
  const [items, setItems] = useState<{ slug: string; manageToken: string; template: string; recipient: string; at: number }[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("ch-my-gifts") ?? "[]")); } catch {} }, []);
  return (
    <div className="wrap dash-head">
      <p className="kicker">এই ডিভাইসে সেভ করা</p>
      <h1>আমার উপহার</h1>
      {items.length === 0 && (
        <>
          <p className="empty-note" style={{ margin: "26px 0" }}>এখনো কোনো উপহার বানাওনি এই ডিভাইসে।</p>
          <Link className="btn" href="/gifts">প্রথমটা বানাও</Link>
        </>
      )}
      {items.length > 0 && (
        <div className="table-scroll" style={{ marginTop: 28 }}>
          <table className="swiss">
            <thead>
              <tr>
                <th scope="col">নং</th><th scope="col">প্রাপক</th><th scope="col">টেমপ্লেট</th>
                <th scope="col">তারিখ</th><th scope="col">কাজ</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i, idx) => (
                <tr key={i.slug}>
                  <td className="num">{num(idx + 1)}</td>
                  <td><strong className="serif" style={{ fontSize: "1.22rem", fontWeight: 900 }}>{i.recipient}</strong></td>
                  <td>{i.template}</td>
                  <td style={{ whiteSpace: "nowrap" }}>{new Date(i.at).toLocaleDateString("bn-BD")}</td>
                  <td>
                    <span style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <Link className="btn ghost" style={{ padding: "7px 16px" }} href={`/g/${i.slug}`}>দেখো</Link>
                      <Link className="btn" style={{ padding: "7px 16px" }} href={`/manage/${i.manageToken}`}>ম্যানেজ</Link>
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

export function Admin() {
  const [secret, setSecret] = useState("");
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  async function load() {
    const res = await fetch("/api/admin", { headers: { "x-admin-secret": secret } });
    if (!res.ok) { setError("অ্যাডমিন সিক্রেট ঠিক নেই, অথবা সার্ভারে সেট করা নেই।"); return; }
    setError(""); setData(await res.json());
  }
  async function act(action: string, slug: string) {
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-secret": secret },
      body: JSON.stringify({ action, slug }) });
    void load();
  }
  const reports = (data?.reports as { id: string; giftSlug?: string; gift_slug?: string; reason: string }[]) ?? [];
  return (
    <div className="wrap dash-head">
      <p className="kicker">ছোট্ট হাসি · ভেতরের পাতা</p>
      <h1>অ্যাডমিন</h1>
      <label htmlFor="secret">অ্যাডমিন সিক্রেট</label>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <input id="secret" type="password" value={secret} onChange={e => setSecret(e.target.value)} style={{ flex: "1 1 260px" }} />
        <button className="btn" onClick={() => void load()}>লোড করো</button>
      </div>
      {error && <p role="alert" className="alert">{error}</p>}
      {data && <>
        <div className="stat-grid">
          <article className="stat">
            <p className="k">মোট উপহার</p>
            <p className="v">{String(data.totalGifts)}</p>
          </article>
          <article className="stat">
            <p className="k">রিপোর্ট</p>
            <p className="v">{reports.length}</p>
          </article>
        </div>
        <h2 style={{ fontSize: "clamp(1.7rem,4vw,2.3rem)", margin: "8px 0 16px" }}>অ্যানালিটিক্স</h2>
        <pre className="swiss-pre">{JSON.stringify(data.analytics, null, 2)}</pre>
        <h2 style={{ fontSize: "clamp(1.7rem,4vw,2.3rem)", margin: "34px 0 16px" }}>রিপোর্ট</h2>
        {reports.length === 0
          ? <p className="empty-note">কোনো রিপোর্ট নেই।</p>
          : (
            <div className="table-scroll">
              <table className="swiss">
                <thead>
                  <tr><th scope="col">নং</th><th scope="col">উপহার</th><th scope="col">কারণ</th><th scope="col">কাজ</th></tr>
                </thead>
                <tbody>
                  {reports.map((r, i) => (
                    <tr key={r.id}>
                      <td className="num">{num(i + 1)}</td>
                      <td className="mono"><strong>{r.giftSlug ?? r.gift_slug}</strong></td>
                      <td>{r.reason}</td>
                      <td>
                        <button className="chip" onClick={() => void act("takedown", r.giftSlug ?? r.gift_slug ?? "")}>
                          টেকডাউন
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </>}
    </div>
  );
}
