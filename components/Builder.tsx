"use client";
import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Gift, Locale, TemplateDef } from "@chotto/core";
import { MUSIC, RELATIONSHIPS, THEMES, suggestionsFor } from "@chotto/core";
import { track } from "./ui";

const Recipient = dynamic(() => import("./Recipient"), { loading: () => <div className="skeleton" style={{ height: 420 }} /> });

const L = {
  bn: { recipient: "কার জন্য", sender: "তোমার নাম", relation: "সম্পর্ক", message: "বার্তা", theme: "থিম", music: "মিউজিক",
    photo: "ছবি (ঐচ্ছিক)", voice: "ভয়েস নোট রেকর্ড", unlock: "কখন খুলবে", expiry: "লিংক থাকবে", email: "ইমেইল (ঐচ্ছিক, সাড়া পেলে জানাতে)",
    create: "ফ্রি উপহার বানাও", creating: "বানানো হচ্ছে", suggest: "বার্তা সাজেশন", preview: "লাইভ প্রিভিউ",
    warn: "লিংক যার কাছে যাবে, সে-ই খুলতে পারবে। পাবলিক পোস্ট কোরো না।", share: "শেয়ার করো", copy: "লিংক কপি",
    manage: "ম্যানেজ লিংক (গোপন রাখো)", done: "তৈরি! এখন পাঠিয়ে দাও", err: "কিছু একটা ভুল হয়েছে, আবার চেষ্টা করো" },
  en: { recipient: "For whom", sender: "Your name", relation: "Relationship", message: "Message", theme: "Theme", music: "Music",
    photo: "Photo (optional)", voice: "Record voice note", unlock: "Unlock at", expiry: "Link lasts", email: "Email (optional, for reply alerts)",
    create: "Create free gift", creating: "Creating", suggest: "Message suggestions", preview: "Live preview",
    warn: "Anyone with the link can open it. Do not post it publicly.", share: "Share", copy: "Copy link",
    manage: "Manage link (keep secret)", done: "Done! Send it now", err: "Something went wrong, try again" },
};
const FIELD_LABEL: Record<string, { bn: string; en: string; ph: string }> = {
  condition: { bn: "সম্ভাব্য শর্ত", en: "Possible condition", ph: "দুই প্লেট ফুচকা" },
  age: { bn: "বয়স", en: "Age", ph: "21" },
  awardTitle: { bn: "অ্যাওয়ার্ডের নাম", en: "Award title", ph: "বছরের সেরা মানুষ" },
  coupons: { bn: "কুপন (প্রতি লাইনে একটা)", en: "Coupons (one per line)", ph: "এক প্লেট ফুচকা\nরিকশা ট্যুর" },
  reasons: { bn: "কারণ (প্রতি লাইনে একটা)", en: "Reasons (one per line)", ph: "তোমার হাসি\nতোমার যত্ন" },
  clauses: { bn: "ধারা (প্রতি লাইনে একটা)", en: "Clauses (one per line)", ph: "সিন করে রিপ্লাই দিতে হবে" },
  amount: { bn: "সালামির পরিমাণ ৳", en: "Salami amount ৳", ph: "500" },
  memories: { bn: "স্মৃতি (প্রতি লাইনে একটা)", en: "Memories (one per line)", ph: "প্রথম দেখা\nবৃষ্টির দিন" },
  headline: { bn: "বড় খবর", en: "Headline", ph: "পাস করেছি!" },
};

export default function Builder({ tpl, locale }: { tpl: TemplateDef; locale: Locale }) {
  const t = L[locale];
  const [form, setForm] = useState({
    recipientName: "", senderName: "", relationship: "other", message: tpl[locale].demo,
    theme: "sunrise", music: "piano", unlockAt: "", expiryDays: 365, creatorEmail: "",
  });
  const [config, setConfig] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<string | undefined>();
  const [voice, setVoice] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ publicSlug: string; manageToken: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  const previewGift: Gift = useMemo(() => ({
    id: "preview", publicSlug: "preview", templateSlug: tpl.slug, locale,
    senderName: form.senderName || (locale === "bn" ? "তুমি" : "You"),
    recipientName: form.recipientName || (locale === "bn" ? "প্রিয়জন" : "Dear one"),
    relationship: form.relationship, message: form.message, theme: form.theme, music: form.music,
    photoDataUrl: photo, voiceDataUrl: voice, expiryDays: form.expiryDays, config,
    status: "active", createdAt: Date.now(), expiresAt: Date.now() + 86400_000, openCount: 0, noAttempts: 0,
  }), [form, config, photo, voice, tpl.slug, locale]);

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("JPG/PNG/WebP only"); return; }
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
    cv.getContext("2d")?.drawImage(bmp, 0, 0, cv.width, cv.height);
    setPhoto(cv.toDataURL("image/jpeg", 0.78));
  }
  async function toggleVoice() {
    if (recorder.current?.state === "recording") { recorder.current.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream); const chunks: Blob[] = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach(tr => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 450_000) { setError("Voice note too long"); return; }
        const reader = new FileReader();
        reader.onload = () => setVoice(String(reader.result));
        reader.readAsDataURL(blob);
      };
      recorder.current = rec; rec.start();
      setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 30_000);
    } catch { setError("Microphone unavailable"); }
  }
  async function create() {
    setBusy(true); setError(""); track("preview");
    try {
      const res = await fetch("/api/gifts", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: tpl.slug, locale, ...form, unlockAt: form.unlockAt || undefined,
          creatorEmail: form.creatorEmail || undefined, photoDataUrl: photo, voiceDataUrl: voice, config }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "failed");
      setResult(data);
      try {
        const mine = JSON.parse(localStorage.getItem("ch-my-gifts") ?? "[]");
        mine.unshift({ slug: data.publicSlug, manageToken: data.manageToken, template: tpl.slug, recipient: form.recipientName, at: Date.now() });
        localStorage.setItem("ch-my-gifts", JSON.stringify(mine.slice(0, 100)));
      } catch {}
    } catch { setError(t.err); } finally { setBusy(false); }
  }
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = result ? `${origin}/g/${result.publicSlug}` : "";
  const shareText = encodeURIComponent(`${form.recipientName}, তোমার জন্য একটা সারপ্রাইজ আছে: ${shareUrl}`);

  if (result) return (
    <div className="card" style={{ padding: 28, textAlign: "center" }}>
      <div style={{ fontSize: 64 }} aria-hidden>🎉</div>
      <h2 style={{ fontSize: "2rem" }}>{t.done}</h2>
      <p style={{ wordBreak: "break-all", fontWeight: 700 }}>{shareUrl}</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 16 }}>
        <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${shareText}`}>WhatsApp</a>
        <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://www.facebook.com/dialog/send?link=${encodeURIComponent(shareUrl)}&app_id=0&redirect_uri=${encodeURIComponent(origin)}`}>Messenger</a>
        <button className="btn sun" onClick={() => { void navigator.clipboard.writeText(shareUrl); track("share_click"); }}>{t.copy}</button>
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button className="btn ghost" onClick={() => void navigator.share({ url: shareUrl, title: "Chotto Hashi" })}>{t.share}</button>)}
      </div>
      <p style={{ marginTop: 22, color: "var(--muted)" }}>{t.manage}</p>
      <p style={{ wordBreak: "break-all" }}><a href={`/manage/${result.manageToken}`}>{origin}/manage/{result.manageToken}</a></p>
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(340px,100%),1fr))", gap: 28, alignItems: "start" }}>
      <form onSubmit={e => { e.preventDefault(); void create(); }} aria-label={tpl[locale].name}>
        <label htmlFor="recipient">{t.recipient} *</label>
        <input id="recipient" required maxLength={60} value={form.recipientName} onChange={e => set("recipientName", e.target.value)} />
        <label htmlFor="sender">{t.sender} *</label>
        <input id="sender" required maxLength={60} value={form.senderName} onChange={e => set("senderName", e.target.value)} />
        <label htmlFor="relation">{t.relation}</label>
        <select id="relation" value={form.relationship} onChange={e => set("relationship", e.target.value)}>
          {RELATIONSHIPS.map(r => <option key={r} value={r}>{r.replace("-", " ")}</option>)}
        </select>
        <label htmlFor="message">{t.message} *</label>
        <textarea id="message" required rows={4} maxLength={1200} value={form.message} onChange={e => set("message", e.target.value)} />
        <p style={{ fontWeight: 700, margin: "10px 0 6px" }}>{t.suggest}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {suggestionsFor(tpl.occasion, locale).map(s => (
            <button type="button" key={s} className="chip" onClick={() => set("message", s)}>{s.slice(0, 34)}…</button>))}
        </div>
        {tpl.fields.map(f => (
          <div key={f}>
            <label htmlFor={`cfg-${f}`}>{FIELD_LABEL[f]?.[locale] ?? f}</label>
            <textarea id={`cfg-${f}`} rows={f === "coupons" || f === "reasons" || f === "clauses" || f === "memories" ? 3 : 1}
              placeholder={FIELD_LABEL[f]?.ph} value={config[f] ?? ""}
              onChange={e => setConfig(c => ({ ...c, [f]: e.target.value }))} />
          </div>
        ))}
        <label htmlFor="theme">{t.theme}</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {THEMES.map(th => <button type="button" key={th} className="chip" aria-pressed={form.theme === th} onClick={() => set("theme", th)}>{th}</button>)}
        </div>
        <label htmlFor="music">{t.music}</label>
        <select id="music" value={form.music} onChange={e => set("music", e.target.value)}>
          {MUSIC.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <label htmlFor="photo">{t.photo}</label>
        <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void onPhoto(e.target.files?.[0])} />
        <div style={{ marginTop: 14 }}>
          <button type="button" className="chip" onClick={() => void toggleVoice()}>🎙️ {t.voice}{voice ? " ✓" : ""}</button>
        </div>
        <label htmlFor="unlock">{t.unlock}</label>
        <input id="unlock" type="datetime-local" value={form.unlockAt} onChange={e => set("unlockAt", e.target.value)} />
        <label htmlFor="expiry">{t.expiry}</label>
        <select id="expiry" value={form.expiryDays} onChange={e => set("expiryDays", Number(e.target.value))}>
          <option value={7}>7 days</option><option value={30}>30 days</option>
          <option value={90}>90 days</option><option value={365}>1 year</option>
        </select>
        <label htmlFor="email">{t.email}</label>
        <input id="email" type="email" value={form.creatorEmail} onChange={e => set("creatorEmail", e.target.value)} />
        <p style={{ background: "var(--accent-2)", border: "2px solid var(--line)", borderRadius: 12, padding: "8px 12px", fontWeight: 700 }}>{t.warn}</p>
        {error && <p role="alert" style={{ color: "var(--accent)", fontWeight: 800 }}>{error}</p>}
        <button className="btn" type="submit" disabled={busy} style={{ width: "100%", justifyContent: "center", fontSize: "1.15rem", padding: 16 }}>
          {busy ? t.creating : t.create}
        </button>
      </form>
      <div style={{ position: "sticky", top: 92 }}>
        <p className="sticker" style={{ marginBottom: 12 }}>{t.preview}</p>
        <Recipient gift={previewGift} preview />
      </div>
    </div>
  );
}
