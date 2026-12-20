"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Gift, Locale, TemplateDef, TemplateFieldDef } from "@chotto/core";
import { MUSIC, RELATIONSHIPS, TEMPLATE_FIELDS, defaultConfig, parseList, parsePairs, suggestionsFor } from "@chotto/core";
import { Icon, VoicePlayer, speakServerSegments, stopSpeech, track, useMusic, type VoiceMode } from "./ui";
import { planTts } from "../lib/banglish";
import { CURATED_TIMEZONES, wallTimeInTzToIso } from "../lib/tz";
import Image from "next/image";
import { artFor } from "../lib/art";

import Recipient from "./Recipient";

const L = {
  bn: { recipient: "কার জন্য", sender: "তোমার নাম", relation: "সম্পর্ক", message: "বার্তা", music: "সুর",
    photo: "ছবি (ঐচ্ছিক)", voice: "কণ্ঠ", unlock: "কখন খুলবে (জন্মদিনের সারপ্রাইজ)", unlockHint: "নিচে টাইমজোন বেছে নাও — যেমন প্রাপক বাংলাদেশে থাকলে Asia/Dhaka রাখলেই BD রাত ১২টায় খুলবে, তুমি আমেরিকায় থাকলেও। ওই সময়ের আগে লিংক খুললে কাউন্টডাউন দেখাবে, সময় হলেই নিজে নিজে খুলে যাবে। খালি রাখলে এখনই খুলবে।", musicPreview: "শুনে দেখো", musicStop: "থামাও", musicNames: { none: "সুর নয়", piano: "রোমান্টিক পিয়ানো", strings: "শান্ত স্ট্রিংস", lofi: "নরম লো-ফাই", celebration: "উৎসবের সুর" } as Record<string,string>, expiryNames: ["৭ দিন","৩০ দিন","৯০ দিন","১ বছর"], expiry: "লিংক থাকবে", email: "ইমেইল (ঐচ্ছিক, সাড়া পেলে জানাতে)",
    create: "ফ্রি উপহার বানাও", creating: "বানানো হচ্ছে", suggest: "বার্তা সাজেশন", preview: "লাইভ প্রিভিউ — প্রাপক যেমন দেখবে",
    warn: "লিংক যার কাছে যাবে, সে-ই খুলতে পারবে। পাবলিক পোস্ট কোরো না।", share: "শেয়ার করো", copy: "লিংক কপি", copied: "কপি হয়েছে",
    manage: "ম্যানেজ লিংক (গোপন রাখো)", done: "তৈরি! এখন পাঠিয়ে দাও", err: "কিছু একটা ভুল হয়েছে, আবার চেষ্টা করো",
    offline: "ইন্টারনেট নেই মনে হচ্ছে। কানেকশন ঠিক করে আবার চেষ্টা করো, লেখা সব ঠিক আছে।", retry: "আবার চেষ্টা করো",
    s1: "কার জন্য, কে পাঠাচ্ছ", s2: "মনের কথাটা লেখো", s3: "ছবি আর কণ্ঠ", s4: "সুর", s5: "পাঠানোর আগে",
    tplSection: (name: string) => `${name} — নিজের মতো সাজাও`,
    record: "নিজের গলায় রেকর্ড করো", recording: "রেকর্ড হচ্ছে… থামাতে ট্যাপ করো", recorded: "রেকর্ড করা হয়েছে",
    deleteVoice: "মুছে ফেলো", ttsPreview: "বার্তাটা শুনে দেখো", ttsStop: "থামাও",
    ttsNote: "প্রাপক “শুনো” বাটনে ট্যাপ করলেই বার্তাটা পড়ে শোনানো হবে — সব ফোনেই চলবে, ফোনে আলাদা বাংলা কণ্ঠ থাকা লাগবে না।",
    ttsErr: "এই মুহূর্তে শোনানো যাচ্ছে না, একটু পরে আবার চেষ্টা করো।",
    ttsConverted: "বাংলিশ বুঝেছি — কণ্ঠে এভাবে পড়া হবে", ttsConvertedHint: "ভুল থাকলে ঠিক করে দাও, এই লেখাটাই পড়ে শোনানো হবে। তোমার আসল বার্তা যেমন আছে তেমনই দেখাবে।",
    ttsReset: "আবার অটো করো",
    add: "আরেকটা যোগ করো", remove: "মুছে ফেলো", up: "উপরে নাও", down: "নিচে নামাও", clear: "মুছে ফেলো",
    scenes: ["শুরু", "বার্তা", "খেলা", "উত্তর"],
    photoHeic: "এই ছবিটা HEIC ফরম্যাটে, ব্রাউজার পড়তে পারছে না। গ্যালারি থেকে JPG/PNG করে বা স্ক্রিনশট নিয়ে দাও।",
    photoBad: "এই ছবিটা পড়া যাচ্ছে না। অন্য একটা ছবি দাও (JPG, PNG বা WebP)।",
    photoBig: "ছবিটা অনেক বড়। ছোট সাইজের একটা ছবি দাও।",
    micDenied: "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। ব্রাউজারের সেটিংসে মাইক চালু করে আবার চেষ্টা করো, অথবা “পড়ে শোনাবে” বেছে নাও।",
    micNone: "এই ডিভাইসে মাইক্রোফোন পাওয়া যাচ্ছে না। “পড়ে শোনাবে” বেছে নিলেই বার্তাটা কণ্ঠে শোনানো হবে।",
    voiceLong: "ভয়েস নোটটা অনেক লম্বা হয়ে গেছে, ছোট করে আবার রেকর্ড করো।",
    needMin: (n: number) => `কমপক্ষে ${n}টা লাগবে`, needOne: "এটা খালি রাখা যাবে না",
    numRange: (a: number, b: number) => `${a} থেকে ${b} এর মধ্যে দাও`,
    tooLong: "লেখা অনেক বড় হয়ে গেছে, একটু ছোট করো",
    fixFirst: "লাল দাগ দেওয়া জায়গাগুলো ঠিক করে আবার চেষ্টা করো",
    voiceModes: { record: "নিজের গলা", tts: "পড়ে শোনাবে", both: "দুটোই", none: "কণ্ঠ নয়" } as Record<VoiceMode, string>,
    voiceHints: { record: "তুমি রেকর্ড করবে, প্রাপক তোমার গলাই শুনবে।", tts: "বার্তাটা কণ্ঠে পড়ে শোনানো হবে, সব ফোনেই চলবে।",
      both: "তোমার রেকর্ডিংও থাকবে, বার্তা পড়ে শোনানোর বাটনও।", none: "কোনো কণ্ঠ থাকবে না, শুধু লেখা আর ছবি।" } as Record<VoiceMode, string> },
  en: { recipient: "For whom", sender: "Your name", relation: "Relationship", message: "Message", music: "Music",
    photo: "Photo (optional)", voice: "Voice", unlock: "Unlock at (birthday surprise)", unlockHint: "Pick the timezone below — e.g. keep Asia/Dhaka and it opens at BD midnight even if you are in America. Before that moment the link shows a countdown and opens by itself. Leave empty to open right away.", musicPreview: "Preview", musicStop: "Stop", musicNames: { none: "No music", piano: "Romantic piano", strings: "Calm strings", lofi: "Soft lo-fi", celebration: "Festive tune" } as Record<string,string>, expiryNames: ["7 days","30 days","90 days","1 year"], expiry: "Link lasts", email: "Email (optional, for reply alerts)",
    create: "Create free gift", creating: "Creating", suggest: "Message suggestions", preview: "Live preview — as they will see it",
    warn: "Anyone with the link can open it. Do not post it publicly.", share: "Share", copy: "Copy link", copied: "Copied",
    manage: "Manage link (keep secret)", done: "Done! Send it now", err: "Something went wrong, try again",
    offline: "Looks like you are offline. Reconnect and retry — everything you typed is still here.", retry: "Try again",
    s1: "Who it is for, who sends it", s2: "Write from the heart", s3: "Photo and voice", s4: "Music", s5: "Before you send",
    tplSection: (name: string) => `${name} — make it yours`,
    record: "Record in your own voice", recording: "Recording… tap to stop", recorded: "Recorded",
    deleteVoice: "Delete", ttsPreview: "Hear the message read aloud", ttsStop: "Stop",
    ttsNote: "They tap “Listen” and the message is read aloud — it works on every phone, no device voice needed.",
    ttsErr: "Could not read it aloud right now, try again in a bit.",
    ttsConverted: "Banglish detected — this is what will be read aloud", ttsConvertedHint: "Fix anything wrong; this exact text will be spoken. Your original message still shows as written.",
    ttsReset: "Reset to auto",
    add: "Add another", remove: "Remove", up: "Move up", down: "Move down", clear: "Clear",
    scenes: ["Start", "Message", "Play", "Reply"],
    photoHeic: "That photo is HEIC and this browser cannot read it. Export it as JPG/PNG or use a screenshot.",
    photoBad: "That photo could not be read. Try another one (JPG, PNG or WebP).",
    photoBig: "That photo is too large. Try a smaller one.",
    micDenied: "Microphone permission was denied. Allow the mic in browser settings and retry, or choose “Read aloud”.",
    micNone: "No microphone found on this device. Choose “Read aloud” and the message will still be spoken.",
    voiceLong: "That voice note is too long, record a shorter one.",
    needMin: (n: number) => `At least ${n} needed`, needOne: "This cannot be empty",
    numRange: (a: number, b: number) => `Enter a number from ${a} to ${b}`,
    tooLong: "That text is too long, shorten it a little",
    fixFirst: "Fix the highlighted fields and try again",
    voiceModes: { record: "My voice", tts: "Read aloud", both: "Both", none: "No voice" } as Record<VoiceMode, string>,
    voiceHints: { record: "You record it, they hear your actual voice.", tts: "The message is read aloud, on every phone.",
      both: "Your recording, plus a read-aloud button.", none: "No voice at all, just words and photo." } as Record<VoiceMode, string> },
};

const RELATION_LABELS: Record<string, { bn: string; en: string }> = {
  girlfriend: { bn: "প্রেমিকা", en: "Girlfriend" }, boyfriend: { bn: "প্রেমিক", en: "Boyfriend" },
  wife: { bn: "স্ত্রী", en: "Wife" }, husband: { bn: "স্বামী", en: "Husband" },
  mother: { bn: "মা", en: "Mother" }, father: { bn: "বাবা", en: "Father" },
  brother: { bn: "ভাই", en: "Brother" }, sister: { bn: "বোন", en: "Sister" },
  "best-friend": { bn: "সেরা বন্ধু", en: "Best friend" }, teacher: { bn: "শিক্ষক", en: "Teacher" },
  other: { bn: "অন্য কেউ", en: "Someone else" },
};
const toLocalInput = (iso: string) => {
  const d = new Date(iso); if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function Builder({ tpl, locale }: { tpl: TemplateDef; locale: Locale }) {
  const t = L[locale];
  const fields = TEMPLATE_FIELDS[tpl.slug] ?? [];
  const [form, setForm] = useState({
    recipientName: "", senderName: "", relationship: "other", message: tpl[locale].demo,
    music: "piano", unlockAt: "", expiryDays: 365, creatorEmail: "",
  });
  // Template-specific config, prefilled with this template's own defaults.
  const [config, setConfig] = useState<Record<string, string>>(() => defaultConfig(tpl.slug, locale));
  // List/pair editors keep local rows (incl. blank ones being typed into);
  // the joined string is derived into config on every change.
  const [lists, setLists] = useState<Record<string, string[]>>(() => {
    const d = defaultConfig(tpl.slug, locale); const out: Record<string, string[]> = {};
    for (const f of fields) if (f.kind === "list") out[f.key] = parseList(d[f.key], [""], f.max ?? 8);
    return out;
  });
  const [pairs, setPairs] = useState<Record<string, { title: string; note: string }[]>>(() => {
    const d = defaultConfig(tpl.slug, locale); const out: Record<string, { title: string; note: string }[]> = {};
    for (const f of fields) if (f.kind === "pairs") out[f.key] = parsePairs(d[f.key], [["", ""]], f.max ?? 8);
    return out;
  });
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [unlockTz, setUnlockTz] = useState("Asia/Dhaka");
  const [previewScene, setPreviewScene] = useState(2); // play scene: template fields visible live
  const [voiceMode, setVoiceMode] = useState<VoiceMode>("both");
  const [photo, setPhoto] = useState<string | undefined>();
  const [voice, setVoice] = useState<string | undefined>();
  const [recording, setRecording] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [musicPreview, setMusicPreview] = useState(false);
  useMusic(form.music, musicPreview);
  const [ttsError, setTtsError] = useState(false);
  const [ttsEdit, setTtsEdit] = useState<{ source: string; text: string } | null>(null);
  const ttsRun = useRef(0);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{ publicSlug: string; manageToken: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));
  const wantsRecord = voiceMode === "record" || voiceMode === "both";
  const wantsTts = voiceMode === "tts" || voiceMode === "both";

  const ttsPlan = useMemo(() => planTts(form.message), [form.message]);
  const ttsText = ttsEdit && ttsEdit.source === form.message ? ttsEdit.text : ttsPlan.ttsText;
  const showTtsConverted = wantsTts && (ttsPlan.kind === "banglish" || ttsPlan.kind === "mixed");
  const senderTz = useMemo(() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } }, []);
  const allTimezones = useMemo<string[]>(() => {
    try { return (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? [...CURATED_TIMEZONES]; }
    catch { return [...CURATED_TIMEZONES]; }
  }, []);
  const fullConfig = useMemo(() => {
    const out: Record<string, string> = { ...config, voiceMode };
    if (tpl.slug === "birthday-countdown" && form.unlockAt) out.unlockTz = unlockTz;
    if (wantsTts && ttsText.trim()) { out.ttsText = ttsText.trim().slice(0, 1200); out.ttsLocale = planTts(ttsText).locale; }
    for (const [k, rows] of Object.entries(lists)) out[k] = rows.map(r => r.trim()).filter(Boolean).join("\n");
    for (const [k, rows] of Object.entries(pairs))
      out[k] = rows.filter(r => r.title.trim() || r.note.trim())
        .map(r => r.note.trim() ? `${r.title.trim()} :: ${r.note.trim()}` : r.title.trim()).join("\n");
    for (const k of Object.keys(out)) if (!out[k]?.trim()) delete out[k];
    return out;
  }, [config, lists, pairs, voiceMode, wantsTts, ttsText, tpl.slug, form.unlockAt, unlockTz]);

  useEffect(() => () => { ttsRun.current += 1; stopSpeech(); }, []);
  // Success replaces the long form: bring its heading into view (not clipped
  // under the sticky header, not left at the old scroll position).
  useEffect(() => {
    if (result) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [result]);
  const previewGift: Gift = useMemo(() => ({
    id: "preview", publicSlug: "preview", templateSlug: tpl.slug, locale,
    senderName: form.senderName || (locale === "bn" ? "তুমি" : "You"),
    recipientName: form.recipientName || (locale === "bn" ? "প্রিয়জন" : "Dear one"),
    relationship: form.relationship, message: form.message, theme: "sunrise", music: form.music,
    photoDataUrl: photo, voiceDataUrl: wantsRecord ? voice : undefined,
    expiryDays: form.expiryDays, config: fullConfig,
    status: "active", createdAt: Date.now(), expiresAt: Date.now() + 86400_000, openCount: 0, noAttempts: 0,
  }), [form, fullConfig, photo, voice, wantsRecord, tpl.slug, locale]);

  function validateFields(): boolean {
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const v = fullConfig[f.key] ?? "";
      if (v.length > 600) { errs[f.key] = t.tooLong; continue; }
      if (f.kind === "list") {
        const n = (lists[f.key] ?? []).filter(r => r.trim()).length;
        if (n < (f.min ?? 1)) errs[f.key] = t.needMin(f.min ?? 1);
      } else if (f.kind === "pairs") {
        const n = (pairs[f.key] ?? []).filter(r => r.title.trim()).length;
        if (n < (f.min ?? 1)) errs[f.key] = t.needMin(f.min ?? 1);
      } else if (f.kind === "number") {
        const n = Number(v);
        if (!v || Number.isNaN(n) || n < (f.min ?? 0) || n > (f.max ?? 99999)) errs[f.key] = t.numRange(f.min ?? 0, f.max ?? 99999);
      } else if (f.kind === "text" || f.kind === "textarea") {
        if (!v.trim()) errs[f.key] = t.needOne;
      }
    }
    setFieldErr(errs);
    const first = Object.keys(errs)[0];
    if (first) document.getElementById(`cfgwrap-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    return !first;
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(""); setCanRetry(false);
    if (file.size > 25_000_000) { setError(t.photoBig); return; }
    const isHeic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(file);
    } catch {
      // iOS Safari can often decode HEIC via <img> even when bitmap fails.
      try {
        const url = URL.createObjectURL(file);
        const img = document.createElement("img");
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("decode")); img.src = url; });
        bmp = await createImageBitmap(img);
        URL.revokeObjectURL(url);
      } catch { setError(isHeic ? t.photoHeic : t.photoBad); return; }
    }
    // Compress until comfortably under the server's 400k-char cap.
    let maxSide = 900; let dataUrl = "";
    for (let attempt = 0; attempt < 4; attempt++) {
      const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(bmp.width * scale)); cv.height = Math.max(1, Math.round(bmp.height * scale));
      cv.getContext("2d")?.drawImage(bmp, 0, 0, cv.width, cv.height);
      dataUrl = cv.toDataURL("image/jpeg", 0.8 - attempt * 0.12);
      if (dataUrl.length < 370_000) break;
      maxSide = Math.round(maxSide * 0.75);
    }
    bmp.close?.();
    setPhoto(dataUrl);
  }
  async function toggleVoice() {
    if (recorder.current?.state === "recording") { recorder.current.stop(); return; }
    setError(""); setCanRetry(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError(t.micNone); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream); const chunks: Blob[] = [];
      rec.ondataavailable = e => chunks.push(e.data);
      rec.onstop = () => {
        setRecording(false);
        stream.getTracks().forEach(tr => tr.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 450_000) { setError(t.voiceLong); return; }
        const reader = new FileReader();
        reader.onload = () => setVoice(String(reader.result));
        reader.readAsDataURL(blob);
      };
      recorder.current = rec; rec.start(); setRecording(true);
      setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 30_000);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotFoundError" || name === "OverconstrainedError" ? t.micNone : t.micDenied);
    }
  }
  function stopTtsPreview() { ttsRun.current += 1; stopSpeech(); setSpeaking(false); }
  async function toggleTtsPreview() {
    if (speaking) { stopTtsPreview(); return; }
    const run = ++ttsRun.current;
    setSpeaking(true); setTtsError(false);
    const ok = await speakServerSegments(planTts(ttsText).segments, () => {
      if (ttsRun.current === run) setSpeaking(false);
    });
    if (ttsRun.current !== run) return; // stopped meanwhile
    if (!ok) { setSpeaking(false); setTtsError(true); }
  }
  async function create() {
    if (busyRef.current) return; // double-tap guard
    if (!validateFields()) { setError(t.fixFirst); setCanRetry(false); return; }
    busyRef.current = true; setBusy(true); setError(""); setCanRetry(false);
    track("preview"); stopTtsPreview();
    try {
      if (typeof navigator !== "undefined" && !navigator.onLine) throw new TypeError("offline");
      const res = await fetch("/api/gifts", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: tpl.slug, locale, ...form, theme: "sunrise", unlockAt: tpl.slug === "birthday-countdown" && form.unlockAt ? wallTimeInTzToIso(form.unlockAt, unlockTz) || undefined : undefined,
          creatorEmail: form.creatorEmail || undefined, photoDataUrl: photo,
          voiceDataUrl: wantsRecord ? voice : undefined, config: fullConfig }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "failed");
      setResult(data);
      try {
        const mine = JSON.parse(localStorage.getItem("ch-my-gifts") ?? "[]");
        mine.unshift({ slug: data.publicSlug, manageToken: data.manageToken, template: tpl.slug, recipient: form.recipientName, at: Date.now() });
        localStorage.setItem("ch-my-gifts", JSON.stringify(mine.slice(0, 100)));
      } catch {}
    } catch (e) {
      const offline = e instanceof TypeError || (typeof navigator !== "undefined" && !navigator.onLine);
      setError(offline ? t.offline : t.err);
      setCanRetry(true);
    } finally { busyRef.current = false; setBusy(false); }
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
        <a className="btn ghost" target="_blank" rel="noreferrer" href={`https://www.facebook.com/dialog/share?href=${encodeURIComponent(shareUrl)}`}>Messenger</a>
        <button className="btn sun" onClick={() => { void navigator.clipboard.writeText(shareUrl).then(() => setCopied(true)).catch(() => {}); track("share_click"); }}>
          {copied ? t.copied : t.copy}</button>
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button className="btn ghost" onClick={() => void navigator.share({ url: shareUrl, title: "Chotto Hashi" })}>{t.share}</button>)}
      </div>
      <p className="voice-manage-label">{t.manage}</p>
      <p className="voice-share-url"><a href={`/manage/${result.manageToken}`}>{origin}/manage/{result.manageToken}</a></p>
    </div>
  );

  const section = (n: string, title: string) => (
    <h2 className="voice-section"><span>{n}</span>{title}</h2>
  );
  const move = <T,>(rows: T[], i: number, dir: -1 | 1): T[] => {
    const j = i + dir; if (j < 0 || j >= rows.length) return rows;
    const next = [...rows]; [next[i], next[j]] = [next[j], next[i]]; return next;
  };

  function renderField(f: TemplateFieldDef) {
    const meta = f[locale];
    const err = fieldErr[f.key];
    const errEl = err ? <p role="alert" className="tpl-field-err">{err}</p> : null;
    const hintEl = meta.hint ? <p className="voice-hint tpl-hint">{meta.hint}</p> : null;
    const clearErr = () => setFieldErr(e => (e[f.key] ? { ...e, [f.key]: "" } : e));
    if (f.kind === "list") {
      const rows = lists[f.key] ?? [""];
      const setRows = (r: string[]) => { clearErr(); setLists(s => ({ ...s, [f.key]: r })); };
      return (
        <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
          <label>{meta.label}</label>{hintEl}
          {rows.map((row, i) => (
            <div key={i} className="tpl-row">
              <span className="tpl-row-num" aria-hidden>{i + 1}</span>
              <input aria-label={`${meta.label} ${i + 1}`} maxLength={f.itemMax ?? 90} value={row}
                placeholder={i === 0 ? meta.ph : undefined}
                onChange={e => setRows(rows.map((r, j) => j === i ? e.target.value : r))} />
              <button type="button" className="tpl-icon-btn" aria-label={t.up} disabled={i === 0}
                onClick={() => setRows(move(rows, i, -1))}><Icon name="arrowL" size={15} style={{ transform: "rotate(90deg)" }} /></button>
              <button type="button" className="tpl-icon-btn" aria-label={t.down} disabled={i === rows.length - 1}
                onClick={() => setRows(move(rows, i, 1))}><Icon name="arrowL" size={15} style={{ transform: "rotate(-90deg)" }} /></button>
              <button type="button" className="tpl-icon-btn danger" aria-label={t.remove}
                disabled={rows.length <= 1}
                onClick={() => setRows(rows.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
            </div>
          ))}
          {rows.length < (f.max ?? 8) && (
            <button type="button" className="tpl-add" onClick={() => setRows([...rows, ""])}>
              <Icon name="sparkle" size={15} /> {t.add} ({rows.filter(r => r.trim()).length}/{f.max ?? 8})
            </button>)}
          {errEl}
        </div>
      );
    }
    if (f.kind === "pairs") {
      const rows = pairs[f.key] ?? [{ title: "", note: "" }];
      const setRows = (r: { title: string; note: string }[]) => { clearErr(); setPairs(s => ({ ...s, [f.key]: r })); };
      const [l1, l2] = f.pairLabels?.[locale] ?? ["", ""];
      return (
        <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
          <label>{meta.label}</label>{hintEl}
          {rows.map((row, i) => (
            <div key={i} className="tpl-pair">
              <span className="tpl-row-num" aria-hidden>{i + 1}</span>
              <input aria-label={`${l1} ${i + 1}`} maxLength={f.itemMax ?? 80} value={row.title} placeholder={l1}
                onChange={e => setRows(rows.map((r, j) => j === i ? { ...r, title: e.target.value } : r))} />
              <input aria-label={`${l2} ${i + 1}`} maxLength={f.itemMax ?? 80} value={row.note} placeholder={l2}
                onChange={e => setRows(rows.map((r, j) => j === i ? { ...r, note: e.target.value } : r))} />
              <span className="tpl-pair-btns">
                <button type="button" className="tpl-icon-btn" aria-label={t.up} disabled={i === 0}
                  onClick={() => setRows(move(rows, i, -1))}><Icon name="arrowL" size={15} style={{ transform: "rotate(90deg)" }} /></button>
                <button type="button" className="tpl-icon-btn" aria-label={t.down} disabled={i === rows.length - 1}
                  onClick={() => setRows(move(rows, i, 1))}><Icon name="arrowL" size={15} style={{ transform: "rotate(-90deg)" }} /></button>
                <button type="button" className="tpl-icon-btn danger" aria-label={t.remove} disabled={rows.length <= 1}
                  onClick={() => setRows(rows.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button>
              </span>
            </div>
          ))}
          {rows.length < (f.max ?? 8) && (
            <button type="button" className="tpl-add" onClick={() => setRows([...rows, { title: "", note: "" }])}>
              <Icon name="sparkle" size={15} /> {t.add} ({rows.filter(r => r.title.trim()).length}/{f.max ?? 8})
            </button>)}
          {errEl}
        </div>
      );
    }
    if (f.kind === "select") {
      const value = config[f.key] ?? f.options?.[0]?.value ?? "";
      return (
        <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
          <label id={`cfg-${f.key}`}>{meta.label}</label>{hintEl}
          <div className="voice-chip-row" role="group" aria-labelledby={`cfg-${f.key}`}>
            {(f.options ?? []).map(o => (
              <button type="button" key={o.value} className={`chip${value === o.value ? " sel" : ""}`}
                aria-pressed={value === o.value}
                onClick={() => { clearErr(); setConfig(c => ({ ...c, [f.key]: o.value })); }}>{o[locale]}</button>
            ))}
          </div>
          {errEl}
        </div>
      );
    }
    if (f.kind === "number") {
      return (
        <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
          <label htmlFor={`cfg-${f.key}`}>{meta.label}{f.suffix ? ` (${f.suffix})` : ""}</label>{hintEl}
          <input id={`cfg-${f.key}`} type="number" inputMode="numeric" min={f.min} max={f.max}
            placeholder={meta.ph} value={config[f.key] ?? ""}
            onChange={e => { clearErr(); setConfig(c => ({ ...c, [f.key]: e.target.value.replace(/[^\d]/g, "").slice(0, 6) })); }} />
          {errEl}
        </div>
      );
    }
    if (f.kind === "datetime") {
      const iso = config[f.key] ?? "";
      return (
        <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
          <label htmlFor={`cfg-${f.key}`}>{meta.label}</label>{hintEl}
          <div className="tpl-row">
            <input id={`cfg-${f.key}`} type="datetime-local" value={iso ? toLocalInput(iso) : ""}
              onChange={e => { clearErr(); const v = e.target.value;
                setConfig(c => ({ ...c, [f.key]: v ? new Date(v).toISOString() : "" })); }} />
            {iso && <button type="button" className="tpl-icon-btn danger" aria-label={t.clear}
              onClick={() => setConfig(c => ({ ...c, [f.key]: "" }))}><Icon name="trash" size={15} /></button>}
          </div>
          {errEl}
        </div>
      );
    }
    // text / textarea
    return (
      <div key={f.key} id={`cfgwrap-${f.key}`} className="tpl-field">
        <label htmlFor={`cfg-${f.key}`}>{meta.label}</label>{hintEl}
        {f.kind === "textarea"
          ? <textarea id={`cfg-${f.key}`} rows={2} maxLength={300} placeholder={meta.ph} value={config[f.key] ?? ""}
              onChange={e => { clearErr(); setConfig(c => ({ ...c, [f.key]: e.target.value })); }} />
          : <input id={`cfg-${f.key}`} maxLength={120} placeholder={meta.ph} value={config[f.key] ?? ""}
              onChange={e => { clearErr(); setConfig(c => ({ ...c, [f.key]: e.target.value })); }} />}
        {errEl}
      </div>
    );
  }

  return (
    <div className="voice-builder">
      <style>{BUILDER_CSS}</style>
      <form onSubmit={e => { e.preventDefault(); void create(); }} aria-label={tpl[locale].name}>
        <div className="voice-art-head">
          <Image src={artFor(tpl.slug)} alt={locale === "bn" ? `${tpl.bn.name} উপহারের ছবি — ${tpl.bn.tagline}` : `${tpl.en.name} gift illustration — ${tpl.en.tagline}`} fill priority sizes="(max-width: 900px) 100vw, 640px" style={{ objectFit: "cover" }} />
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
          {RELATIONSHIPS.map(r => <option key={r} value={r}>{RELATION_LABELS[r]?.[locale] ?? r}</option>)}
        </select>

        {section("02", t.s2)}
        <label htmlFor="message">{t.message} *</label>
        <textarea id="message" required rows={4} maxLength={1200} value={form.message} onChange={e => set("message", e.target.value)} />
        <p className="voice-suggest-label">{t.suggest}</p>
        <div className="voice-chip-row">
          {suggestionsFor(tpl.occasion, locale).map(s => (
            <button type="button" key={s} className="chip" onClick={() => set("message", s)}>{s.slice(0, 34)}…</button>))}
        </div>

        {section("03", t.tplSection(tpl[locale].name))}
        <div className="tpl-box">
          <span className="tpl-box-icon" aria-hidden><Icon name={tpl.motif} size={26} /></span>
          {fields.map(renderField)}
        </div>

        {section("04", t.s3)}
        <label htmlFor="photo"><Icon name="camera" size={17} /> {t.photo}</label>
        <input id="photo" type="file" accept="image/*" onChange={e => { void onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
        {photo && (
          <figure className="voice-photo-pol">
            <img src={photo} alt={form.recipientName || t.photo} />
            <figcaption>{form.recipientName || tpl[locale].name}</figcaption>
            <button type="button" className="tpl-icon-btn danger voice-photo-del" aria-label={t.deleteVoice}
              onClick={() => setPhoto(undefined)}><Icon name="trash" size={15} /></button>
          </figure>
        )}
        <label id="voice-mode-label"><Icon name="mic" size={17} /> {t.voice}</label>
        <div className="voice-mode-grid" role="radiogroup" aria-labelledby="voice-mode-label">
          {(["record", "tts", "both", "none"] as VoiceMode[]).map(m => (
            <button key={m} type="button" role="radio" aria-checked={voiceMode === m}
              className={`voice-mode${voiceMode === m ? " sel" : ""}`}
              onClick={() => { setVoiceMode(m); stopTtsPreview(); }}>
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
        {wantsTts && (
          <div className="voice-tts-box">
            {showTtsConverted && (
              <div className="voice-tts-converted">
                <label htmlFor="tts-text"><Icon name="volume" size={16} /> {t.ttsConverted}</label>
                <textarea id="tts-text" rows={3} maxLength={1200} value={ttsText}
                  onChange={e => setTtsEdit({ source: form.message, text: e.target.value })} />
                <p className="voice-hint">{t.ttsConvertedHint}</p>
                {ttsEdit && ttsEdit.source === form.message && (
                  <button type="button" className="voice-delete" onClick={() => setTtsEdit(null)}>{t.ttsReset}</button>)}
              </div>
            )}
            <button type="button" className={`voice-tts-btn${speaking ? " on" : ""}`} onClick={() => void toggleTtsPreview()} aria-pressed={speaking}>
              <Icon name={speaking ? "stop" : "volume"} size={19} /> {speaking ? t.ttsStop : t.ttsPreview}
            </button>
            <p className="voice-hint">{t.ttsNote}</p>
            {ttsError && <p role="alert" className="voice-hint voice-hint-warn">{t.ttsErr}</p>}
          </div>
        )}

        {section("05", t.s4)}
        <label htmlFor="music"><Icon name="music" size={16} /> {t.music}</label>
        <div className="tpl-row">
          <select id="music" value={form.music} onChange={e => set("music", e.target.value)}>
            {MUSIC.map(m => <option key={m} value={m}>{t.musicNames[m] ?? m}</option>)}
          </select>
          {form.music !== "none" && (
            <button type="button" className="btn ghost" aria-pressed={musicPreview}
              onClick={() => setMusicPreview(v => !v)}>
              <Icon name={musicPreview ? "stop" : "play"} size={15} /> {musicPreview ? t.musicStop : t.musicPreview}
            </button>)}
        </div>

        {section("06", t.s5)}
        {tpl.slug === "birthday-countdown" && (<>
          <label htmlFor="unlock">{t.unlock}</label>
          <input id="unlock" type="datetime-local" value={form.unlockAt} onChange={e => set("unlockAt", e.target.value)} />
          <label htmlFor="unlock-tz">{locale === "bn" ? "কার সময় অনুযায়ী খুলবে?" : "Opens in whose timezone?"}</label>
          <select id="unlock-tz" value={unlockTz} onChange={e => setUnlockTz(e.target.value)}>
            <optgroup label={locale === "bn" ? "সাধারণ" : "Common"}>
              {CURATED_TIMEZONES.map(z => (
                <option key={z} value={z}>{z}{z === senderTz ? (locale === "bn" ? " (তোমারটা)" : " (yours)") : ""}</option>
              ))}
              {senderTz && !(CURATED_TIMEZONES as readonly string[]).includes(senderTz) && (
                <option value={senderTz}>{senderTz}{locale === "bn" ? " (তোমারটা)" : " (yours)"}</option>)}
            </optgroup>
            <optgroup label={locale === "bn" ? "সব টাইমজোন" : "All timezones"}>
              {allTimezones.filter(z => !(CURATED_TIMEZONES as readonly string[]).includes(z)).map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </optgroup>
          </select>
          <p className="voice-hint">{t.unlockHint}</p>
          {form.unlockAt && (() => {
            const iso = wallTimeInTzToIso(form.unlockAt, unlockTz);
            if (!iso) return null;
            const at = new Date(iso);
            const chosen = at.toLocaleString(locale === "bn" ? "bn-BD" : "en-US", { timeZone: unlockTz, dateStyle: "full", timeStyle: "short" });
            const mine = senderTz && senderTz !== unlockTz
              ? at.toLocaleString(locale === "bn" ? "bn-BD" : "en-US", { timeZone: senderTz, dateStyle: "full", timeStyle: "short" }) : "";
            return (
              <p className="voice-hint" role="status">
                {locale === "bn"
                  ? `খুলবে: ${chosen} (${unlockTz})${mine ? ` = তোমার সময়ে ${mine} (${senderTz})` : ""}`
                  : `Opens: ${chosen} (${unlockTz})${mine ? ` = ${mine} your time (${senderTz})` : ""}`}
              </p>);
          })()}
        </>)}
        <label htmlFor="expiry">{t.expiry}</label>
        <select id="expiry" value={form.expiryDays} onChange={e => set("expiryDays", Number(e.target.value))}>
          {[7,30,90,365].map((d,i) => <option key={d} value={d}>{t.expiryNames[i]}</option>)}
        </select>
        <label htmlFor="email">{t.email}</label>
        <input id="email" type="email" value={form.creatorEmail} onChange={e => set("creatorEmail", e.target.value)} />
        <p className="voice-warn">{t.warn}</p>
        {error && (
          <div role="alert" className="voice-error-box">
            <p className="voice-error">{error}</p>
            {canRetry && <button type="button" className="btn sun" disabled={busy} onClick={() => void create()}>{t.retry}</button>}
          </div>
        )}
        <button className="btn voice-create" type="submit" disabled={busy} aria-busy={busy}>
          {busy ? t.creating : t.create} <Icon name="send" size={19} />
        </button>
      </form>

      <div className="voice-preview-col" id="builder-preview">
        <p className="sticker voice-preview-label">{t.preview}</p>
        <div className="tpl-scene-row" role="group" aria-label={t.preview}>
          {t.scenes.map((s, i) => (
            <button type="button" key={s} className={`chip${previewScene === i ? " sel" : ""}`}
              aria-pressed={previewScene === i} onClick={() => setPreviewScene(i)}>{s}</button>
          ))}
        </div>
        <Recipient key={previewScene} gift={previewGift} preview initialScene={previewScene} />
      </div>
    </div>
  );
}

const BUILDER_CSS = `
.voice-builder{--story-red:#e23a1e;--story-blue:#1d3fae;--story-gold:#f2a007;--story-paper:#faf3e7;
  display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:34px;align-items:start}
.voice-builder label{display:flex;align-items:center;gap:7px}
.voice-builder input,.voice-builder textarea,.voice-builder select{max-width:100%;box-sizing:border-box}
.voice-art-head{position:relative;border:3px solid var(--ink,#17130e);box-shadow:8px 8px 0 var(--ink,#17130e);
  overflow:hidden;min-height:150px;background:linear-gradient(150deg,#ffe9c9,#ffd3e0);display:flex;flex-direction:column;
  justify-content:flex-end;padding:16px;margin-bottom:8px}
.voice-art-head img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.voice-art-head::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,rgb(23 19 14/.68))}
.voice-art-name{position:relative;z-index:1;color:#fff;font-family:var(--font-display),serif;font-weight:900;
  font-size:2rem;line-height:1.08;text-shadow:3px 3px 0 rgb(23 19 14/.85);overflow-wrap:anywhere}
.voice-art-tag{position:relative;z-index:1;color:#fff;font-weight:600;text-shadow:0 2px 8px rgb(0 0 0/.6)}
.voice-section{display:flex;align-items:baseline;gap:12px;font-family:var(--font-display),serif;font-weight:900;
  font-size:1.45rem;margin:30px 0 4px;padding-top:18px;border-top:2.5px solid var(--ink,#17130e);overflow-wrap:anywhere}
.voice-section span{color:var(--story-red);font-size:1rem;letter-spacing:.08em;flex:0 0 auto;white-space:nowrap;min-width:max-content}
.voice-suggest-label{font-weight:700;margin:12px 0 6px}
.voice-chip-row{display:flex;gap:8px;flex-wrap:wrap}
.voice-chip-row .chip.sel{background:var(--story-gold);transform:rotate(-1deg)}
.tpl-box{position:relative;border:2.5px solid var(--ink,#17130e);background:#fffdf7;box-shadow:6px 6px 0 var(--story-gold);
  padding:6px 16px 18px;margin-top:14px}
.tpl-box-icon{position:absolute;top:-17px;right:14px;width:40px;height:40px;border-radius:50%;background:var(--story-gold);
  border:2.5px solid var(--ink,#17130e);display:grid;place-items:center;color:var(--story-red);box-shadow:3px 3px 0 var(--ink,#17130e)}
.tpl-field{margin-top:14px}
.tpl-field label{font-weight:800}
.tpl-hint{margin:2px 0 8px;font-size:.88rem}
.tpl-field-err{color:var(--story-red);font-weight:800;margin:7px 0 0}
.tpl-row{display:flex;gap:7px;align-items:center;margin-top:8px}
.tpl-row input{flex:1;min-width:0}
.tpl-row-num{flex:0 0 26px;width:26px;height:26px;border-radius:50%;background:var(--story-blue);color:#fff;
  border:2px solid var(--ink,#17130e);display:grid;place-items:center;font-weight:900;font-size:13px}
.tpl-pair{display:flex;gap:7px;align-items:center;margin-top:8px;flex-wrap:wrap}
.tpl-pair input{flex:1 1 120px;min-width:0}
.tpl-pair-btns{display:flex;gap:5px}
.tpl-icon-btn{flex:0 0 auto;width:40px;height:40px;display:grid;place-items:center;background:#fff;color:var(--ink,#17130e);
  border:2px solid var(--ink,#17130e);box-shadow:2.5px 2.5px 0 var(--ink,#17130e);cursor:pointer;padding:0}
.tpl-icon-btn:disabled{opacity:.32;cursor:not-allowed;box-shadow:none}
.tpl-icon-btn.danger{color:var(--story-red)}
.tpl-add{display:inline-flex;align-items:center;gap:7px;margin-top:11px;background:var(--story-paper);
  border:2.5px dashed var(--ink,#17130e);padding:8px 14px;font-weight:800;cursor:pointer;
  font-family:var(--font-body),sans-serif;color:var(--ink,#17130e)}
.tpl-add:hover{background:var(--story-gold)}
.tpl-scene-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.tpl-scene-row .chip.sel{background:var(--story-gold);transform:rotate(-1deg)}
.voice-photo-pol{width:150px;background:#fff;border:2px solid var(--ink,#17130e);padding:6px 6px 24px;margin:12px 0 0;
  box-shadow:5px 5px 0 var(--ink,#17130e);transform:rotate(-2.5deg);position:relative}
.voice-photo-pol img{width:100%;height:130px;object-fit:cover;display:block}
.voice-photo-pol figcaption{position:absolute;bottom:3px;left:4px;right:4px;text-align:center;
  font-family:"Caveat","Segoe Script",cursive;font-size:16px;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.voice-photo-del{position:absolute;top:-13px;right:-13px;border-radius:50%}
.voice-mode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(118px,100%),1fr));gap:10px;margin-top:4px}
.voice-mode{display:flex;flex-direction:column;align-items:flex-start;gap:7px;background:#fff;color:var(--ink,#17130e);
  border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);padding:12px;cursor:pointer;
  font-family:var(--font-display),serif;font-weight:800;font-size:1rem;text-align:left;transition:transform .15s}
.voice-mode:hover{transform:translateY(-2px) rotate(-.5deg)}
.voice-mode.sel{background:var(--story-gold);transform:rotate(-1deg);box-shadow:5px 5px 0 var(--story-blue)}
.voice-hint{color:var(--muted,#5c554b);font-weight:600;margin:10px 0 0;font-size:.95rem}
.voice-hint-warn{background:#fff;border:2px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-red);
  padding:10px 13px;color:var(--ink,#17130e)}
.voice-record-box,.voice-tts-box{display:grid;gap:12px;margin-top:14px}
.voice-tts-converted{border:2.5px solid var(--ink,#17130e);background:#fffdf7;box-shadow:5px 5px 0 var(--story-gold);padding:13px 15px;display:grid;gap:8px}
.voice-tts-converted label{font-weight:900}
.voice-tts-converted textarea{width:100%;box-sizing:border-box}
.voice-record-btn,.voice-tts-btn{display:inline-flex;align-items:center;gap:9px;justify-content:center;background:#fff;
  color:var(--ink,#17130e);border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-red);
  padding:13px 18px;cursor:pointer;font-family:var(--font-display),serif;font-weight:900;font-size:1.02rem;overflow-wrap:anywhere}
.voice-record-btn.rec{background:var(--story-red);color:#fff;animation:voice-pulse 1.1s ease-in-out infinite}
.voice-tts-btn{box-shadow:5px 5px 0 var(--story-blue)}
.voice-tts-btn.on{background:var(--story-blue);color:#fff}
@keyframes voice-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
.voice-delete{justify-self:start;display:inline-flex;gap:6px;align-items:center;background:none;border:none;cursor:pointer;min-height:44px;
  font-weight:700;color:var(--story-red);font-family:var(--font-body),sans-serif;padding:8px 4px}
.voice-warn{background:var(--accent-2,#ffb800);border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);
  padding:10px 14px;font-weight:700;margin-top:20px}
.voice-error-box{background:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-red);
  padding:13px 15px;margin-top:16px;display:grid;gap:11px;justify-items:start}
.voice-error{color:var(--story-red);font-weight:800;margin:0}
.voice-create{width:100%;justify-content:center;font-size:1.18rem;padding:17px;margin-top:16px}
.voice-create:disabled{opacity:.55;cursor:wait}
.voice-preview-col{position:sticky;top:92px;min-width:0}
.voice-preview-label{margin-bottom:14px}
.voice-result{--story-red:#e23a1e;--story-gold:#f2a007;padding:34px 28px;text-align:center;max-width:640px;margin:0 auto;scroll-margin-top:110px}
.voice-result-seal{width:92px;height:92px;border-radius:50%;background:var(--story-gold);border:3px solid var(--ink,#17130e);
  display:grid;place-items:center;margin:0 auto 14px;box-shadow:5px 5px 0 var(--ink,#17130e);color:var(--story-red);
  animation:pop .5s cubic-bezier(.34,1.56,.64,1)}
.voice-result h2{font-size:2.1rem}
.voice-share-url{word-break:break-all;font-weight:700}
.voice-result-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px}
.voice-manage-label{margin-top:24px;color:var(--muted,#5c554b);font-weight:700}
@media(max-width:860px){.voice-preview-col{position:static}}
@media(max-width:420px){.tpl-box{padding:6px 11px 15px}.tpl-pair input{flex-basis:100px}.voice-art-name{font-size:1.65rem}.voice-result{padding:26px 16px}.voice-result h2{font-size:1.7rem}.tpl-icon-btn{width:38px;height:38px}}
@media(max-height:540px) and (orientation:landscape){.voice-preview-col{position:static}}
@media(prefers-reduced-motion:reduce){.voice-record-btn.rec,.voice-result-seal{animation:none}.voice-mode{transition:none}}
`;
