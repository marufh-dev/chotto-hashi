"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Gift, Locale, TemplateDef } from "@chotto/core";
import { MUSIC, RELATIONSHIPS, THEMES, suggestionsFor } from "@chotto/core";
import { Icon, VoicePlayer, speak, stopSpeech, track, useTtsAvailable, type VoiceMode } from "./ui";
import Image from "next/image";
import { artFor } from "../lib/art";

const Recipient = dynamic(() => import("./Recipient"), { loading: () => <div className="skeleton" style={{ height: 560 }} /> });

const L = {
  bn: { recipient: "কার জন্য", sender: "তোমার নাম", relation: "সম্পর্ক", message: "বার্তা", theme: "থিম", music: "মিউজিক",
    photo: "ছবি (ঐচ্ছিক)", voice: "কণ্ঠ", unlock: "কখন খুলবে", expiry: "লিংক থাকবে", email: "ইমেইল (ঐচ্ছিক, সাড়া পেলে জানাতে)",
    create: "ফ্রি উপহার বানাও", creating: "বানানো হচ্ছে", suggest: "বার্তা সাজেশন", preview: "লাইভ প্রিভিউ — প্রাপক যেমন দেখবে",
    warn: "লিংক যার কাছে যাবে, সে-ই খুলতে পারবে। পাবলিক পোস্ট কোরো না।", share: "শেয়ার করো", copy: "লিংক কপি",
    manage: "ম্যানেজ লিংক (গোপন রাখো)", done: "তৈরি! এখন পাঠিয়ে দাও", err: "কিছু একটা ভুল হয়েছে, আবার চেষ্টা করো",
    s1: "কার জন্য, কে পাঠাচ্ছ", s2: "মনের কথাটা লেখো", s3: "ছবি আর কণ্ঠ", s4: "রং আর সুর", s5: "পাঠানোর আগে",
    record: "নিজের গলায় রেকর্ড করো", recording: "রেকর্ড হচ্ছে… থামাতে ট্যাপ করো", recorded: "রেকর্ড করা হয়েছে",
    deleteVoice: "মুছে ফেলো", ttsPreview: "বার্তাটা শুনে দেখো", ttsStop: "থামাও",
    ttsNote: "প্রাপক “শুনো” বাটনে ট্যাপ করলে বার্তাটা পড়ে শোনানো হবে।",
    ttsMissing: "এই ব্রাউজারে বাংলা কণ্ঠ পাওয়া যাচ্ছে না, তাই শোনানো বাটনটা প্রাপকের কাছে নাও দেখাতে পারে। নিজের গলায় রেকর্ড করলে নিশ্চিত শুনতে পাবে।",
    voiceModes: { record: "নিজের গলা", tts: "পড়ে শোনাবে", both: "দুটোই", none: "কণ্ঠ নয়" } as Record<VoiceMode, string>,
    voiceHints: { record: "তুমি রেকর্ড করবে, প্রাপক তোমার গলাই শুনবে।", tts: "বার্তাটা যন্ত্রের কণ্ঠে পড়ে শোনানো হবে।",
      both: "তোমার রেকর্ডিংও থাকবে, বার্তা পড়ে শোনানোর বাটনও।", none: "কোনো কণ্ঠ থাকবে না, শুধু লেখা আর ছবি।" } as Record<VoiceMode, string> },
  en: { recipient: "For whom", sender: "Your name", relation: "Relationship", message: "Message", theme: "Theme", music: "Music",
    photo: "Photo (optional)", voice: "Voice", unlock: "Unlock at", expiry: "Link lasts", email: "Email (optional, for reply alerts)",
    create: "Create free gift", creating: "Creating", suggest: "Message suggestions", preview: "Live preview — as they will see it",
    warn: "Anyone with the link can open it. Do not post it publicly.", share: "Share", copy: "Copy link",
    manage: "Manage link (keep secret)", done: "Done! Send it now", err: "Something went wrong, try again",
    s1: "Who it is for, who sends it", s2: "Write from the heart", s3: "Photo and voice", s4: "Colour and music", s5: "Before you send",
    record: "Record in your own voice", recording: "Recording… tap to stop", recorded: "Recorded",
    deleteVoice: "Delete", ttsPreview: "Hear the message read aloud", ttsStop: "Stop",
    ttsNote: "They tap “Listen” and the message is read aloud to them.",
    ttsMissing: "No English voice was found in this browser, so the Listen button may not appear for them. Recording your own voice always works.",
    voiceModes: { record: "My voice", tts: "Read aloud", both: "Both", none: "No voice" } as Record<VoiceMode, string>,
    voiceHints: { record: "You record it, they hear your actual voice.", tts: "The message is read aloud by the device voice.",
      both: "Your recording, plus a read-aloud button.", none: "No voice at all, just words and photo." } as Record<VoiceMode, string> },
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
  const ttsOk = useTtsAvailable(locale);
  const [form, setForm] = useState({
    recipientName: "", senderName: "", relationship: "other", message: tpl[locale].demo,
    theme: "sunrise", music: "piano", unlockAt: "", expiryDays: 365, creatorEmail: "",
  });
  const [config, setConfig] = useState<Record<string, string>>({});
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("both");
  const [photo, setPhoto] = useState<string | undefined>();
  const [voice, setVoice] = useState<string | undefined>();
  const [recording, setRecording] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ publicSlug: string; manageToken: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));
  const wantsRecord = voiceMode === "record" || voiceMode === "both";
  const wantsTts = voiceMode === "tts" || voiceMode === "both";
  const fullConfig = useMemo(() => ({ ...config, voiceMode }), [config, voiceMode]);

  useEffect(() => () => stopSpeech(), []);
  const previewGift: Gift = useMemo(() => ({
    id: "preview", publicSlug: "preview", templateSlug: tpl.slug, locale,
    senderName: form.senderName || (locale === "bn" ? "তুমি" : "You"),
    recipientName: form.recipientName || (locale === "bn" ? "প্রিয়জন" : "Dear one"),
    relationship: form.relationship, message: form.message, theme: form.theme, music: form.music,
    photoDataUrl: photo, voiceDataUrl: wantsRecord ? voice : undefined,
    expiryDays: form.expiryDays, config: fullConfig,
    status: "active", createdAt: Date.now(), expiresAt: Date.now() + 86400_000, openCount: 0, noAttempts: 0,
  }), [form, fullConfig, photo, voice, wantsRecord, tpl.slug, locale]);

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
        setRecording(false);
        stream.getTracks().forEach(tr => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 450_000) { setError("Voice note too long"); return; }
        const reader = new FileReader();
        reader.onload = () => setVoice(String(reader.result));
        reader.readAsDataURL(blob);
      };
      recorder.current = rec; rec.start(); setRecording(true);
      setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 30_000);
    } catch { setError("Microphone unavailable"); }
  }
  function toggleTtsPreview() {
    if (speaking) { stopSpeech(); setSpeaking(false); return; }
    setSpeaking(true);
    if (!speak(form.message, locale, () => setSpeaking(false))) setSpeaking(false);
  }
  async function create() {
    setBusy(true); setError(""); track("preview"); stopSpeech(); setSpeaking(false);
    try {
      const res = await fetch("/api/gifts", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: tpl.slug, locale, ...form, unlockAt: form.unlockAt || undefined,
          creatorEmail: form.creatorEmail || undefined, photoDataUrl: photo,
          voiceDataUrl: wantsRecord ? voice : undefined, config: fullConfig }) });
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
    <div className="voice-result card">
      <style>{BUILDER_CSS}</style>
      <span className="voice-result-seal" aria-hidden><Icon name="burst" size={40} /></span>
      <h2>{t.done}</h2>
      <p className="voice-share-url">{shareUrl}</p>
      <div className="voice-result-row">
        <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${shareText}`}>WhatsApp</a>
        <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://www.facebook.com/dialog/send?link=${encodeURIComponent(shareUrl)}&app_id=0&redirect_uri=${encodeURIComponent(origin)}`}>Messenger</a>
        <button className="btn sun" onClick={() => { void navigator.clipboard.writeText(shareUrl); track("share_click"); }}>{t.copy}</button>
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button className="btn ghost" onClick={() => void navigator.share({ url: shareUrl, title: "Chotto Hashi" })}>{t.share}</button>)}
      </div>
      <p className="voice-manage-label">{t.manage}</p>
      <p className="voice-share-url"><a href={`/manage/${result.manageToken}`}>{origin}/manage/{result.manageToken}</a></p>
    </div>
  );

  const section = (n: string, title: string) => (
    <h3 className="voice-section"><span>{n}</span>{title}</h3>
  );

  return (
    <div className="voice-builder">
      <style>{BUILDER_CSS}</style>
      <form onSubmit={e => { e.preventDefault(); void create(); }} aria-label={tpl[locale].name}>
        <div className="voice-art-head">
          <Image src={artFor(tpl.slug)} alt="" fill priority sizes="(max-width: 900px) 100vw, 640px" style={{ objectFit: "cover" }} />
          <span className="voice-art-name">{tpl[locale].name}</span>
          <span className="voice-art-tag">{tpl[locale].tagline}</span>
        </div>

        {section("01", t.s1)}
        <label htmlFor="recipient">{t.recipient} *</label>
        <input id="recipient" required maxLength={60} value={form.recipientName} onChange={e => set("recipientName", e.target.value)} />
        <label htmlFor="sender">{t.sender} *</label>
        <input id="sender" required maxLength={60} value={form.senderName} onChange={e => set("senderName", e.target.value)} />
        <label htmlFor="relation">{t.relation}</label>
        <select id="relation" value={form.relationship} onChange={e => set("relationship", e.target.value)}>
          {RELATIONSHIPS.map(r => <option key={r} value={r}>{r.replace("-", " ")}</option>)}
        </select>

        {section("02", t.s2)}
        <label htmlFor="message">{t.message} *</label>
        <textarea id="message" required rows={4} maxLength={1200} value={form.message} onChange={e => set("message", e.target.value)} />
        <p className="voice-suggest-label">{t.suggest}</p>
        <div className="voice-chip-row">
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

        {section("03", t.s3)}
        <label htmlFor="photo"><Icon name="camera" size={17} /> {t.photo}</label>
        <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => void onPhoto(e.target.files?.[0])} />
        {photo && (
          <figure className="voice-photo-pol">
            <img src={photo} alt={form.recipientName || t.photo} />
            <figcaption>{form.recipientName || tpl[locale].name}</figcaption>
          </figure>
        )}
        <label id="voice-mode-label"><Icon name="mic" size={17} /> {t.voice}</label>
        <div className="voice-mode-grid" role="radiogroup" aria-labelledby="voice-mode-label">
          {(["record", "tts", "both", "none"] as VoiceMode[]).map(m => (
            <button key={m} type="button" role="radio" aria-checked={voiceMode === m}
              className={`voice-mode${voiceMode === m ? " sel" : ""}`}
              onClick={() => { setVoiceMode(m); stopSpeech(); setSpeaking(false); }}>
              <Icon name={m === "record" ? "mic" : m === "tts" ? "volume" : m === "both" ? "heart" : "mute"} size={20} />
              <span>{t.voiceModes[m]}</span>
            </button>
          ))}
        </div>
        <p className="voice-hint">{t.voiceHints[voiceMode]}</p>

        {wantsRecord && (
          <div className="voice-record-box">
            <button type="button" className={`voice-record-btn${recording ? " rec" : ""}`} onClick={() => void toggleVoice()} aria-pressed={recording}>
              <Icon name={recording ? "stop" : "mic"} size={19} /> {recording ? t.recording : t.record}{voice && !recording ? ` · ${t.recorded}` : ""}
            </button>
            {voice && !recording && (
              <>
                <VoicePlayer src={voice} locale={locale} label={t.recorded} />
                <button type="button" className="voice-delete" onClick={() => setVoice(undefined)}>
                  <Icon name="trash" size={15} /> {t.deleteVoice}
                </button>
              </>
            )}
          </div>
        )}
        {wantsTts && (ttsOk ? (
          <div className="voice-tts-box">
            <button type="button" className={`voice-tts-btn${speaking ? " on" : ""}`} onClick={toggleTtsPreview} aria-pressed={speaking}>
              <Icon name={speaking ? "stop" : "volume"} size={19} /> {speaking ? t.ttsStop : t.ttsPreview}
            </button>
            <p className="voice-hint">{t.ttsNote}</p>
          </div>
        ) : <p className="voice-hint voice-hint-warn">{t.ttsMissing}</p>)}

        {section("04", t.s4)}
        <label id="theme-label">{t.theme}</label>
        <div className="voice-chip-row" role="group" aria-labelledby="theme-label">
          {THEMES.map(th => <button type="button" key={th} className="chip" aria-pressed={form.theme === th} onClick={() => set("theme", th)}>{th}</button>)}
        </div>
        <label htmlFor="music"><Icon name="music" size={16} /> {t.music}</label>
        <select id="music" value={form.music} onChange={e => set("music", e.target.value)}>
          {MUSIC.map(m => <option key={m} value={m}>{m}</option>)}
        </select>

        {section("05", t.s5)}
        <label htmlFor="unlock">{t.unlock}</label>
        <input id="unlock" type="datetime-local" value={form.unlockAt} onChange={e => set("unlockAt", e.target.value)} />
        <label htmlFor="expiry">{t.expiry}</label>
        <select id="expiry" value={form.expiryDays} onChange={e => set("expiryDays", Number(e.target.value))}>
          <option value={7}>7 days</option><option value={30}>30 days</option>
          <option value={90}>90 days</option><option value={365}>1 year</option>
        </select>
        <label htmlFor="email">{t.email}</label>
        <input id="email" type="email" value={form.creatorEmail} onChange={e => set("creatorEmail", e.target.value)} />
        <p className="voice-warn">{t.warn}</p>
        {error && <p role="alert" className="voice-error">{error}</p>}
        <button className="btn voice-create" type="submit" disabled={busy}>
          {busy ? t.creating : t.create} <Icon name="send" size={19} />
        </button>
      </form>

      <div className="voice-preview-col">
        <p className="sticker voice-preview-label">{t.preview}</p>
        <Recipient gift={previewGift} preview />
      </div>
    </div>
  );
}

const BUILDER_CSS = `
.voice-builder{--story-red:#e23a1e;--story-blue:#1d3fae;--story-gold:#f2a007;--story-paper:#faf3e7;
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:34px;align-items:start}
.voice-builder label{display:flex;align-items:center;gap:7px}
.voice-art-head{position:relative;border:3px solid var(--ink,#17130e);box-shadow:8px 8px 0 var(--ink,#17130e);
  overflow:hidden;min-height:150px;background:linear-gradient(150deg,#ffe9c9,#ffd3e0);display:flex;flex-direction:column;
  justify-content:flex-end;padding:16px;margin-bottom:8px}
.voice-art-head img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.voice-art-head::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,rgb(23 19 14/.68))}
.voice-art-name{position:relative;z-index:1;color:#fff;font-family:var(--font-display),serif;font-weight:900;
  font-size:2rem;line-height:1.08;text-shadow:3px 3px 0 rgb(23 19 14/.85)}
.voice-art-tag{position:relative;z-index:1;color:#fff;font-weight:600;text-shadow:0 2px 8px rgb(0 0 0/.6)}
.voice-section{display:flex;align-items:baseline;gap:12px;font-family:var(--font-display),serif;font-weight:900;
  font-size:1.45rem;margin:30px 0 4px;padding-top:18px;border-top:2.5px solid var(--ink,#17130e)}
.voice-section span{color:var(--story-red);font-size:1rem;letter-spacing:.08em}
.voice-suggest-label{font-weight:700;margin:12px 0 6px}
.voice-chip-row{display:flex;gap:8px;flex-wrap:wrap}
.voice-photo-pol{width:150px;background:#fff;border:2px solid var(--ink,#17130e);padding:6px 6px 24px;margin:12px 0 0;
  box-shadow:5px 5px 0 var(--ink,#17130e);transform:rotate(-2.5deg);position:relative}
.voice-photo-pol img{width:100%;height:130px;object-fit:cover;display:block}
.voice-photo-pol figcaption{position:absolute;bottom:3px;left:4px;right:4px;text-align:center;
  font-family:"Caveat","Segoe Script",cursive;font-size:16px;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.voice-mode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px;margin-top:4px}
.voice-mode{display:flex;flex-direction:column;align-items:flex-start;gap:7px;background:#fff;color:var(--ink,#17130e);
  border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);padding:12px;cursor:pointer;
  font-family:var(--font-display),serif;font-weight:800;font-size:1rem;text-align:left;transition:transform .15s}
.voice-mode:hover{transform:translateY(-2px) rotate(-.5deg)}
.voice-mode.sel{background:var(--story-gold);transform:rotate(-1deg);box-shadow:5px 5px 0 var(--story-blue)}
.voice-hint{color:var(--muted,#5c554b);font-weight:600;margin:10px 0 0;font-size:.95rem}
.voice-hint-warn{background:#fff;border:2px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-red);
  padding:10px 13px;color:var(--ink,#17130e)}
.voice-record-box,.voice-tts-box{display:grid;gap:12px;margin-top:14px}
.voice-record-btn,.voice-tts-btn{display:inline-flex;align-items:center;gap:9px;justify-content:center;background:#fff;
  color:var(--ink,#17130e);border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-red);
  padding:13px 18px;cursor:pointer;font-family:var(--font-display),serif;font-weight:900;font-size:1.02rem}
.voice-record-btn.rec{background:var(--story-red);color:#fff;animation:voice-pulse 1.1s ease-in-out infinite}
.voice-tts-btn{box-shadow:5px 5px 0 var(--story-blue)}
.voice-tts-btn.on{background:var(--story-blue);color:#fff}
@keyframes voice-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
.voice-delete{justify-self:start;display:inline-flex;gap:6px;align-items:center;background:none;border:none;cursor:pointer;
  font-weight:700;color:var(--story-red);font-family:var(--font-body),sans-serif;padding:4px}
.voice-warn{background:var(--accent-2,#ffb800);border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);
  padding:10px 14px;font-weight:700;margin-top:20px}
.voice-error{color:var(--story-red);font-weight:800}
.voice-create{width:100%;justify-content:center;font-size:1.18rem;padding:17px;margin-top:6px}
.voice-preview-col{position:sticky;top:92px}
.voice-preview-label{margin-bottom:14px}
.voice-result{--story-red:#e23a1e;--story-gold:#f2a007;padding:34px 28px;text-align:center;max-width:640px;margin:0 auto}
.voice-result-seal{width:92px;height:92px;border-radius:50%;background:var(--story-gold);border:3px solid var(--ink,#17130e);
  display:grid;place-items:center;margin:0 auto 14px;box-shadow:5px 5px 0 var(--ink,#17130e);color:var(--story-red);
  animation:pop .5s cubic-bezier(.34,1.56,.64,1)}
.voice-result h2{font-size:2.1rem}
.voice-share-url{word-break:break-all;font-weight:700}
.voice-result-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}
.voice-manage-label{margin-top:24px;color:var(--muted,#5c554b);font-weight:700}
@media(max-width:860px){.voice-preview-col{position:static}}
@media(prefers-reduced-motion:reduce){.voice-record-btn.rec,.voice-result-seal{animation:none}.voice-mode{transition:none}}
`;
