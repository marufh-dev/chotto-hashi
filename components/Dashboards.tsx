"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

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
  if (error) return <div className="wrap" style={{ paddingTop: 44 }}><h1 style={{ fontSize: "2.4rem" }}>{error}</h1>
    <Link className="btn" href="/gifts">নতুন উপহার বানাও</Link></div>;
  if (!data) return <div className="wrap" style={{ paddingTop: 44 }}><div className="skeleton" style={{ height: 280 }} /></div>;
  const g = data.gift;
  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <span className="sticker">ম্যানেজ ড্যাশবোর্ড</span>
      <h1 style={{ fontSize: "clamp(2.2rem,6vw,3.6rem)", marginTop: 12 }}>{String(g.recipientName)}-এর উপহার</h1>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(180px,100%),1fr))", gap: 16, margin: "22px 0" }}>
        {[["খুলেছে", g.openCount], ["না বলার চেষ্টা", g.noAttempts], ["সাড়া", data.events.length], ["অবস্থা", g.status]].map(([k, v]) => (
          <article key={String(k)} className="card" style={{ padding: 18 }}>
            <p style={{ margin: 0, color: "var(--muted)", fontWeight: 700 }}>{String(k)}</p>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", fontWeight: 800, margin: 0 }}>{String(v)}</p>
          </article>))}
      </div>
      <p>প্রাইভেট লিংক: <a href={`/g/${String(g.publicSlug)}`}>/g/{String(g.publicSlug)}</a></p>
      <h2 style={{ fontSize: "1.8rem", marginTop: 26 }}>সাড়া আর উত্তর</h2>
      {data.events.length === 0 && <p>এখনো কেউ খোলেনি। লিংকটা পাঠিয়ে দাও।</p>}
      {data.events.map(e => (
        <article key={e.id} className="card" style={{ padding: 14, marginTop: 10 }}>
          <strong>{e.type}</strong> · {new Date(e.createdAt).toLocaleString("bn-BD")}
          <p style={{ margin: "4px 0 0" }}>{Object.values(e.payload).join(" ")}</p>
        </article>))}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 26 }}>
        <button className="btn ghost" onClick={() => void act("extend")}>মেয়াদ বাড়াও</button>
        <button className="btn ghost" onClick={() => void act(g.status === "active" ? "revoke" : "restore")}>
          {g.status === "active" ? "লিংক বন্ধ করো" : "আবার চালু করো"}</button>
        <button className="btn" onClick={() => { if (window.confirm("সত্যিই মুছে ফেলবে?")) void act("delete"); }}>মুছে ফেলো</button>
      </div>
    </div>
  );
}

export function MyGifts() {
  const [items, setItems] = useState<{ slug: string; manageToken: string; template: string; recipient: string; at: number }[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("ch-my-gifts") ?? "[]")); } catch {} }, []);
  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <span className="sticker">এই ডিভাইসে সেভ করা</span>
      <h1 style={{ fontSize: "clamp(2.4rem,6vw,4rem)", marginTop: 12 }}>আমার উপহার</h1>
      {items.length === 0 && <><p>এখনো কোনো উপহার বানাওনি এই ডিভাইসে।</p><Link className="btn" href="/gifts">প্রথমটা বানাও</Link></>}
      <div style={{ display: "grid", gap: 14, marginTop: 20 }}>
        {items.map(i => (
          <article key={i.slug} className="card" style={{ padding: 18, display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
            <div><strong style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem" }}>{i.recipient}</strong>
              <p style={{ margin: 0 }}>{i.template} · {new Date(i.at).toLocaleDateString("bn-BD")}</p></div>
            <div style={{ display: "flex", gap: 10 }}>
              <Link className="btn ghost" href={`/g/${i.slug}`}>দেখো</Link>
              <Link className="btn" href={`/manage/${i.manageToken}`}>ম্যানেজ</Link>
            </div>
          </article>))}
      </div>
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
    <div className="wrap" style={{ paddingTop: 34 }}>
      <h1 style={{ fontSize: "2.6rem" }}>অ্যাডমিন</h1>
      <label htmlFor="secret">অ্যাডমিন সিক্রেট</label>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input id="secret" type="password" value={secret} onChange={e => setSecret(e.target.value)} style={{ flex: "1 1 260px" }} />
        <button className="btn" onClick={() => void load()}>লোড করো</button>
      </div>
      {error && <p role="alert" style={{ fontWeight: 800, color: "var(--accent)" }}>{error}</p>}
      {data && <>
        <p style={{ fontSize: "1.3rem" }}>মোট উপহার: <strong>{String(data.totalGifts)}</strong></p>
        <pre className="card" style={{ padding: 16, overflowX: "auto" }}>{JSON.stringify(data.analytics, null, 2)}</pre>
        <h2 style={{ fontSize: "1.8rem" }}>রিপোর্ট</h2>
        {reports.length === 0 && <p>কোনো রিপোর্ট নেই।</p>}
        {reports.map(r => (
          <article key={r.id} className="card" style={{ padding: 14, marginTop: 10 }}>
            <strong>{r.giftSlug ?? r.gift_slug}</strong> · {r.reason}
            <button className="chip" style={{ marginLeft: 12 }} onClick={() => void act("takedown", r.giftSlug ?? r.gift_slug ?? "")}>টেকডাউন</button>
          </article>))}
      </>}
    </div>
  );
}
