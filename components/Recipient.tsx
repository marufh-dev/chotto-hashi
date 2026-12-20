"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Gift, Locale } from "@chotto/core";
import { optionLabel, parseList, parsePairs, templateBySlug } from "@chotto/core";
import { Confetti, Icon, VoicePlayer, speakServerSegments, stopSpeech, useMusic, useReducedMotion, vibrate, type VoiceMode } from "./ui";
import { planTts } from "../lib/banglish";
import Image from "next/image";
import { artFor } from "../lib/art";

const L = {
  bn: { tap: "খুলতে ট্যাপ করো", from: "পাঠিয়েছে", reply: "উত্তর পাঠাও", send: "পাঠাও", thanks: "পাঠানো হয়েছে",
    back: "তুমিও একটা ফ্রি পাঠাও", report: "রিপোর্ট", yes: "হ্যাঁ", no: "না", forgive: "মাফ করলাম",
    condition: "আমার শর্ত", claim: "অ্যাওয়ার্ড নিলাম", claimed: "নেওয়া হয়ে গেছে", redeem: "কুপন ছিঁড়লাম", redeemed: "ছেঁড়া হয়ে গেছে",
    allRedeemed: "সব কুপন ছেঁড়া শেষ, এখন কথা রাখার পালা", accept: "মেনে নিলাম",
    accepted: "চুক্তি মেনে নেওয়া হয়েছে", tickAll: "সব ধারায় টিক দাও, তারপর মেনে নাও",
    scratch: "ঘষে দেখো", revealAll: "পুরোটা দেখো", fortune: "ভাগ্য শোনো",
    download: "ছবি ডাউনলোড", listen: "শুনো", stopListen: "থামাও", voiceFrom: "গলার আওয়াজ",
    musicOn: "পেছনে বাজছে হালকা সুর · বন্ধ করতে ট্যাপ", musicOff: "সুর চালু করতে ট্যাপ করো",
    moments: "আমাদের ছোট্ট মুহূর্তগুলো", forYou: "তোমার জন্য কিছু আছে।", arrived: "একটা উপহার এসেছে",
    waiting: "তোমার উত্তরের অপেক্ষায়", sentYou: "তোমার জন্য পাঠিয়েছে", photoVoice: "ছবি আর গলার আওয়াজ পাঠিয়েছে",
    pickCondition: "একটা শর্ত বেছে নাও", pickReply: "একটা উত্তর বেছে নাও", writeOwn: "নিজে লিখি",
    replyPh: "কিছু বলতে চাও?", next: "পরের দৃশ্য", prev: "আগের দৃশ্য", pullNote: "নোট তোলো",
    openEnvelope: "খামটা খুলো", takeSalami: "সালামি নিলাম", bloom: "ফুল ফোটাও", openBox: "বক্সটা খুলো",
    layer: "স্তর", burstBtn: "আবার উদ্‌যাপন করো", spotlight: "স্পটলাইট জ্বালাও", years: "বছর পূর্ণ হলো",
    blowCandles: "মোমবাতিগুলো ট্যাপ করে নেভাও, মনে মনে একটা ইচ্ছা করো",
    allOut: "সব নিভে গেছে! ইচ্ছাটা পূরণ হোক", relight: "আবার জ্বালাও",
    cakeIn: "কেক আসছে", comeBack: "সময় হলেই কেক জ্বলবে, ততক্ষণ এই পেজটা রেখে দাও",
    days: "দিন", hours: "ঘণ্টা", mins: "মিনিট", secs: "সেকেন্ড",
    reasonLabel: "আমার ভুলটা ছিল", saidYes: "হ্যাঁ বলা হয়ে গেছে",
    salamiFrom: (r: string) => `${r}র পক্ষ থেকে সালামি`,
    fights: "ঝগড়া", laughs: "হাসি", daysTogether: "একসাথে দিন",
    recapDone: "এই বছরটা আমাদেরই ছিল", jarDone: "জার খালি, কিন্তু মন ভরা",
    sealTap: "সিলে ট্যাপ করো", shakeHint: "ফোনটা ঝাঁকাও, অথবা বলটায় ট্যাপ করো",
    reportReason: "রিপোর্টের কারণ", notified: (n: string) => `উত্তর পাঠালেই ${n}কে জানানো হবে`,
    ttsErr: "এই মুহূর্তে শোনানো যাচ্ছে না, একটু পরে আবার চেষ্টা করো",
    saveAccount: "আমার অ্যাকাউন্টে সেভ করো", loginSave: "লগিন করে সেভ করো ও উত্তর দাও",
    saved: "তোমার অ্যাকাউন্টে সেভ হয়েছে", threadTitle: "কথা চলুক", threadPh: "বার্তা লিখো…",
    threadEmpty: "এখনো কোনো বার্তা নেই, প্রথমটা তুমিই লেখো", you: "তুমি",
    claimErr: "সেভ করা যায়নি, আবার চেষ্টা করো", threadErr: "বার্তা পাঠানো যায়নি, আবার চেষ্টা করো",
    conditions: ["ফুচকা খাওয়াতে হবে", "সিনেমা দেখাতে হবে", "রাগ করা যাবে না"],
    noEscalation: ["না", "একদম না", "ভেবে দেখি", "ধরতে পারবে না", "আচ্ছা, ঠিক আছে"],
    quick: ["অনেক ভালো লেগেছে", "হাসি পেয়েছে", "ধন্যবাদ"] },
  en: { tap: "Tap to open", from: "From", reply: "Send a reply", send: "Send", thanks: "Sent",
    back: "Send one back, free", report: "Report", yes: "Yes", no: "No", forgive: "I forgive you",
    condition: "My condition", claim: "Claim award", claimed: "Claimed", redeem: "Tear coupon", redeemed: "Torn",
    allRedeemed: "All coupons torn — now the promises come due", accept: "I accept",
    accepted: "Contract accepted", tickAll: "Tick every clause, then accept",
    scratch: "Scratch here", revealAll: "Reveal all", fortune: "Hear fortune",
    download: "Download image", listen: "Listen", stopListen: "Stop", voiceFrom: "Voice note",
    musicOn: "Soft music playing · tap to stop", musicOff: "Tap to play the music",
    moments: "Our little moments", forYou: "something is here for you.", arrived: "A gift has arrived",
    waiting: "Waiting for your reply", sentYou: "Sent this for you", photoVoice: "Sent a photo and a voice note",
    pickCondition: "Pick a condition", pickReply: "Pick a reply", writeOwn: "Write my own",
    replyPh: "Want to say something?", next: "Next scene", prev: "Previous scene", pullNote: "Pull a note",
    openEnvelope: "Open the envelope", takeSalami: "Take the salami", bloom: "Make it bloom", openBox: "Open the box",
    layer: "Layer", burstBtn: "Celebrate again", spotlight: "Turn on the spotlight", years: "years young",
    blowCandles: "Tap each candle to blow it out, and make a wish",
    allOut: "All out! May the wish come true", relight: "Light them again",
    cakeIn: "Cake in", comeBack: "The cake lights up when the moment arrives — keep this page",
    days: "days", hours: "hrs", mins: "min", secs: "sec",
    reasonLabel: "My mistake was", saidYes: "Yes, officially",
    salamiFrom: (r: string) => `Salami from your ${r.toLowerCase()}`,
    fights: "Fights", laughs: "Laughs", daysTogether: "Days together",
    recapDone: "This year was ours", jarDone: "Jar empty, heart full",
    sealTap: "Tap the seal", shakeHint: "Shake your phone, or tap the ball",
    reportReason: "Report reason", notified: (n: string) => `${n} will be notified when you reply`,
    ttsErr: "Could not read it aloud right now, try again in a bit",
    saveAccount: "Save to my account", loginSave: "Log in to save and reply",
    saved: "Saved to your account", threadTitle: "Keep talking", threadPh: "Write a message…",
    threadEmpty: "No messages yet, write the first one", you: "You",
    claimErr: "Could not save it, try again", threadErr: "Could not send that, try again",
    conditions: ["Treat me to fuchka", "Take me to a movie", "No more anger"],
    noEscalation: ["No", "Absolutely not", "Let me think", "You cannot catch me", "Fine, okay"],
    quick: ["Loved it", "Made me laugh", "Thank you"] },
};
const FORTUNES = {
  bn: ["আজ তোমার জন্য ভালো খবর আসছে", "পুরনো বন্ধু হঠাৎ খোঁজ নেবে", "ছোট্ট একটা ঝুঁকি বড় হাসি আনবে", "আজ রিকশা ভাড়া কম লাগবে, মন ভালো থাকবে"],
  en: ["Good news is coming for you today", "An old friend will suddenly check in", "A small risk brings a big smile", "Today feels lighter than yesterday"],
};
const FLOWER_COLORS: Record<string, string> = { shimul: "#e23a1e", palash: "#f2760a", ganda: "#f2a007", beli: "#ff7ab8" };
const REACTIONS = ["heart", "laugh", "tear", "party"] as const;
type ThreadMsg = { id: string; text: string; mine: boolean; at?: number };
function normalizeMessages(data: unknown, senderName: string): ThreadMsg[] {
  const raw = Array.isArray(data) ? data
    : Array.isArray((data as { messages?: unknown })?.messages) ? (data as { messages: unknown[] }).messages : [];
  return raw.flatMap((m, i) => {
    if (!m || typeof m !== "object") return [];
    const r = m as Record<string, unknown>;
    const text = [r.text, r.body, r.message].find(v => typeof v === "string" && v.trim()) as string | undefined;
    if (!text) return [];
    const role = typeof r.role === "string" ? r.role : typeof r.sender === "string" ? r.sender : "";
    const author = [r.authorName, r.senderName, r.fromName].find(v => typeof v === "string") as string | undefined;
    const mine = typeof r.mine === "boolean" ? r.mine
      : typeof r.isMine === "boolean" ? r.isMine
      : role ? role === "recipient" || role === "me"
      : !!author && author !== senderName;
    const at = typeof r.createdAt === "number" ? r.createdAt
      : typeof r.createdAt === "string" ? Date.parse(r.createdAt) : undefined;
    return [{ id: typeof r.id === "string" ? r.id : `m-${i}`, text, mine, at }];
  });
}
const num = (v: string | undefined, fallback: number, lo: number, hi: number) => {
  const n = Number(v); return Number.isFinite(n) && v?.trim() ? Math.max(lo, Math.min(hi, Math.round(n))) : fallback;
};

export default function Recipient({ gift, preview = false, initialScene = 0, localeOverride }: {
  gift: Gift; preview?: boolean; initialScene?: number; localeOverride?: Locale;
}) {
  const locale: Locale = localeOverride ?? gift.locale;
  const t = L[locale];
  const tpl = templateBySlug(gift.templateSlug);
  const cfg = gift.config ?? {};
  const reduced = useReducedMotion();
  const [scene, setScene] = useState(() => Math.max(0, Math.min(3, initialScene)));
  const [fire, setFire] = useState(0);
  const [reply, setReply] = useState("");
  const [chip, setChip] = useState("");
  const [sent, setSent] = useState("");
  const [reported, setReported] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [attempts, setAttempts] = useState(0);
  const [step, setStep] = useState(0);
  const [sound, setSound] = useState(false);
  const [count, setCount] = useState(5);
  const [remain, setRemain] = useState<number | null>(null);
  const [cakeReady, setCakeReady] = useState(false);
  const [lit, setLit] = useState<Set<number> | null>(null); // null = all lit
  const [openedLetter, setOpenedLetter] = useState(false);
  const [redeemed, setRedeemed] = useState<Set<number>>(new Set());
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);
  const [claimedLocal, setClaimedLocal] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState(false);
  const ttsRun = useRef(0);
  const completedRef = useRef(false);
  const burstRef = useRef(false);
  const claimedByMe = !!(gift as Gift & { claimedByMe?: boolean }).claimedByMe;
  const [me, setMe] = useState<{ user: unknown } | null>(null); // null = not checked yet
  const [claimed, setClaimed] = useState(claimedByMe);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState(false);
  const [thread, setThread] = useState<ThreadMsg[] | null>(null);
  const [threadText, setThreadText] = useState("");
  const [threadBusy, setThreadBusy] = useState(false);
  const [threadError, setThreadError] = useState(false);
  const [burstHearts, setBurstHearts] = useState<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const voiceMode = (cfg.voiceMode as VoiceMode | undefined) || (gift.voiceDataUrl ? "both" : "tts");
  const showRecord = !!gift.voiceDataUrl && (voiceMode === "record" || voiceMode === "both");
  // Server TTS works on every phone, so the Listen button always shows.
  const showTts = voiceMode === "tts" || voiceMode === "both";
  useMusic(gift.music, sound && scene > 0, voicePlaying || speaking);

  /* Template config, parsed defensively — old gifts without the new keys
     fall back to generic defaults and still render. */
  const slug = gift.templateSlug;
  const coupons = parsePairs(cfg.coupons, [["এক প্লেট ফুচকা", "যখন চাইবে"], ["রিকশা ট্যুর", ""], ["আগে সরি বলব", ""]], 6);
  const reasons = parseList(cfg.reasons, ["তোমার হাসি", "তোমার যত্ন", "তুমি আছো বলেই"], 8);
  const clauses = parseList(cfg.clauses, ["সিন করে রিপ্লাই দিতে হবে", "রাগ হলে আগে খেতে হবে"], 6);
  const memories = parsePairs(cfg.memories, [["", "প্রথম দেখা"], ["", "বৃষ্টির দিন"], ["", "হাসির রাত"]], 8);
  const fortunes = parseList(cfg.fortunes, FORTUNES[locale], 8);
  const conditionOptions = parseList(cfg.conditions,
    cfg.condition ? [cfg.condition, ...t.conditions] : t.conditions, 5);
  const noLabels = parseList(cfg.noLabels, t.noEscalation, 6);
  const isMan = slug === "man-bhangano";
  const chips = isMan ? conditionOptions : t.quick;
  const senderSub = scene === 3 ? t.waiting : scene === 1 && (gift.photoDataUrl || showRecord) ? t.photoVoice : t.sentYou;
  const candleCount = num(cfg.candles, 5, 1, 12);
  const countdownTarget = cfg.countdownAt ? Date.parse(cfg.countdownAt) : NaN;

  async function event(type: string, payload: Record<string, string> = {}, silent = false) {
    if (preview) { if (!silent) setSent(t.thanks); return; }
    try {
      await fetch(`/api/gifts/${gift.publicSlug}/events`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, payload }) });
    } catch { /* recipient flow never blocks on analytics */ }
    if (!silent) setSent(t.thanks);
  }
  function celebrate(big = false) { setFire(f => f + 1); vibrate(big ? [20, 40, 20] : 14); }
  function go(next: number) {
    const n = Math.max(0, Math.min(3, next));
    if (n === scene) return;
    ttsRun.current += 1; stopSpeech(); setSpeaking(false);
    if (n === 3 && !completedRef.current) {
      completedRef.current = true;
      void event("completed", {}, true);
    }
    if (scene === 0 && n > 0 && !openedRef.current) {
      openedRef.current = true;
      if (gift.music !== "none") setSound(true);
      void event("opened", {}, true);
    }
    vibrate(12);
    setScene(n);
  }
  // cancel TTS on unmount
  useEffect(() => () => { ttsRun.current += 1; stopSpeech(); }, []);
  // On the reply scene: who is logged in (for claim), and the thread if claimed.
  useEffect(() => {
    if (preview || scene !== 3) return;
    if (me === null) {
      let live = true;
      fetch("/api/auth/me")
        .then(r => (r.ok ? r.json() : { user: null }))
        .then(data => { if (live) setMe({ user: (data as { user?: unknown })?.user ?? null }); })
        .catch(() => { if (live) setMe({ user: null }); });
      return () => { live = false; };
    }
  }, [preview, scene, me]);
  useEffect(() => {
    if (preview || scene !== 3 || !claimed || thread !== null) return;
    void loadThread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, scene, claimed, thread]);
  // Birthday: live countdown to the chosen moment, else a quick 5-count.
  useEffect(() => {
    if (slug !== "birthday-countdown" || scene !== 2) return;
    if (Number.isFinite(countdownTarget) && countdownTarget > Date.now()) {
      const tick = () => {
        const r = countdownTarget - Date.now();
        setRemain(Math.max(0, r));
        if (r <= 0) { setCakeReady(true); celebrate(true); }
      };
      tick();
      const id = setInterval(tick, 1000);
      return () => clearInterval(id);
    }
    setRemain(null); setCakeReady(false); setCount(5);
    let c = 5;
    const id = setInterval(() => {
      c -= 1; setCount(c);
      if (c <= 0) { clearInterval(id); setCakeReady(true); celebrate(true); }
    }, 800);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, slug, cfg.countdownAt]);
  // Good-news burst the moment the play scene opens.
  useEffect(() => {
    if (slug !== "good-news-card" || scene !== 2 || burstRef.current) return;
    burstRef.current = true;
    const id = setTimeout(() => celebrate(true), 380);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, slug]);
  // Fortune: real phone shake where the browser allows it (tap always works).
  useEffect(() => {
    if (slug !== "fortune-teller" || scene !== 2) return;
    let last = 0; let px = 0, py = 0, pz = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
      const delta = Math.abs(a.x - px) + Math.abs((a.y ?? 0) - py) + Math.abs((a.z ?? 0) - pz);
      px = a.x; py = a.y ?? 0; pz = a.z ?? 0;
      const now = Date.now();
      if (delta > 32 && now - last > 1100) { last = now; setStep(s => s + 1); celebrate(); }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, slug]);
  // tilt parallax (pointer + device orientation), off for reduced motion
  useEffect(() => {
    if (reduced) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      const el = stageRef.current; if (!el || e.gamma == null || e.beta == null) return;
      el.style.setProperty("--px", String(Math.max(-1, Math.min(1, e.gamma / 28))));
      el.style.setProperty("--py", String(Math.max(-1, Math.min(1, (e.beta - 42) / 28))));
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [reduced]);
  function onPointerMove(e: React.PointerEvent) {
    if (reduced || !stageRef.current) return;
    const r = stageRef.current.getBoundingClientRect();
    stageRef.current.style.setProperty("--px", String(((e.clientX - r.left) / r.width - .5) * 2));
    stageRef.current.style.setProperty("--py", String(((e.clientY - r.top) / r.height - .5) * 2));
  }
  function onStageClick(e: React.MouseEvent) {
    // Panels hold the interactive scenes: taps inside never navigate, so
    // scratching, tearing, ticking and scrolling cannot flip the scene.
    if ((e.target as HTMLElement).closest("button,a,input,textarea,select,canvas,label,.story-panel,[data-no-nav]")) return;
    const r = stageRef.current?.getBoundingClientRect(); if (!r) return;
    go((e.clientX - r.left) / r.width < 0.32 ? scene - 1 : scene + 1);
  }
  function runaway() {
    const w = stageRef.current?.clientWidth ?? 360;
    // Keep the No button inside the panel: small hops, never past the edge.
    const maxX = Math.min(42, Math.max(20, w / 9));
    setNoPos({ x: (Math.random() * 2 - 1) * maxX, y: (Math.random() * 2 - 1) * 26 });
    setAttempts(a => a + 1);
    vibrate(8);
    void event("no_attempt", {}, true);
  }
  async function toggleTts() {
    if (speaking) { ttsRun.current += 1; stopSpeech(); setSpeaking(false); return; }
    const run = ++ttsRun.current;
    setSpeaking(true); setTtsError(false);
    const ok = await speakServerSegments(planTts(gift.message, cfg.ttsText).segments, () => {
      if (ttsRun.current === run) setSpeaking(false);
    });
    if (ttsRun.current !== run) return; // stopped / moved scene meanwhile
    if (!ok) { setSpeaking(false); setTtsError(true); }
  }
  async function loadThread() {
    try {
      const res = await fetch(`/api/gifts/${gift.publicSlug}/messages`);
      if (res.ok) setThread(normalizeMessages(await res.json(), gift.senderName));
      else setThread(prev => prev ?? []);
    } catch { setThread(prev => prev ?? []); }
  }
  async function claimGift() {
    setClaimBusy(true); setClaimError(false);
    try {
      const res = await fetch(`/api/gifts/${gift.publicSlug}/claim`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      if (!res.ok && res.status !== 409) throw new Error("claim_failed");
      setClaimed(true); celebrate();
      void loadThread();
    } catch { setClaimError(true); } finally { setClaimBusy(false); }
  }
  async function sendThread() {
    const text = threadText.trim();
    if (!text || threadBusy) return;
    setThreadBusy(true); setThreadError(false);
    try {
      const res = await fetch(`/api/gifts/${gift.publicSlug}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("send_failed");
      setThreadText("");
      const data = await res.json().catch(() => null);
      const list = normalizeMessages(data, gift.senderName);
      if (list.length > 1) setThread(list);
      else if (list.length === 1) setThread(prev => [...(prev ?? []), { ...list[0], mine: true }]);
      else await loadThread();
    } catch { setThreadError(true); } finally { setThreadBusy(false); }
  }
  function react(r: string) {
    void event("reacted", { reaction: r }, true);
    setBurstHearts(h => [...h.slice(-14), Date.now() + Math.random()]);
    celebrate();
  }
  async function sendReply() {
    const text = reply.trim() || chip;
    if (!text || sendingReply) return;
    setSendingReply(true);
    vibrate([20, 40, 20]);
    try {
      if (isMan) await event("condition", { condition: text });
      else await event("replied", { text });
      celebrate(true);
    } finally { setSendingReply(false); }
  }
  const playHeading = useMemo(() => tpl?.[locale].name ?? "", [tpl, locale]);
  // Listen + music stay reachable on play/reply scenes too, not just scene 1.
  const audioBar = (showTts || gift.music !== "none" || showRecord) ? (
    <div className="story-audio-bar" data-no-nav>
      {showTts && (
        <button type="button" className={`story-audio-btn${speaking ? " on" : ""}`} onClick={() => void toggleTts()} aria-pressed={speaking}>
          <Icon name={speaking ? "stop" : "volume"} size={16} /> {speaking ? t.stopListen : t.listen}
        </button>
      )}
      {gift.music !== "none" && (
        <button type="button" className="story-audio-btn dark" aria-pressed={sound} onClick={() => setSound(s => !s)}>
          <Icon name={sound ? "music" : "mute"} size={15} /> {sound ? t.musicOn : t.musicOff}
        </button>
      )}
    </div>
  ) : null;

  return (
    <div ref={stageRef} className={`story-stage theme-sunrise${preview ? " story-preview" : ""}`}
      onClick={onStageClick} onPointerMove={onPointerMove} tabIndex={0} role="region"
      aria-label={`${gift.recipientName} — ${playHeading}`}
      onKeyDown={e => { if (e.key === "ArrowRight") go(scene + 1); if (e.key === "ArrowLeft") go(scene - 1); }}>
      <style>{STORY_CSS}</style>
      <Image className="story-bg" src={artFor(gift.templateSlug)} alt="" aria-hidden fill priority sizes="480px" />
      <div className="story-scrim" aria-hidden />
      <div className="story-grain" aria-hidden />
      <Confetti fire={fire} />
      {burstHearts.map((id, i) => (
        <span key={id} className="story-burst-heart" aria-hidden
          style={{ left: `${8 + ((i * 37) % 82)}%`, bottom: `${30 + ((i * 23) % 34)}%`, animationDelay: `${(i % 5) * 90}ms` }}>
          <Icon name="heart" size={20 + (i % 3) * 8} />
        </span>
      ))}

      <div className="story-progress" aria-hidden>
        {[0, 1, 2, 3].map(i => (
          <i key={i} className={i < scene ? "done" : i === scene ? "now" : ""}><b /></i>
        ))}
      </div>
      <div className="story-sender">
        <span className="story-avatar" aria-hidden>{gift.senderName.trim().charAt(0) || "?"}</span>
        <span className="story-sender-text"><span className="story-sender-name">{gift.senderName}</span><span className="story-sender-sub">{senderSub}</span></span>
      </div>
      <div className="story-logo" aria-hidden>{locale === "bn" ? <>ছোট্ট <b>হাসি</b></> : <>Chotto <b>Hashi</b></>}</div>
      {!preview && (
        <button type="button" className="story-report-top" data-no-nav disabled={reported}
          aria-label={t.report}
          onClick={async e => {
            e.stopPropagation();
            if (reported) return;
            const reason = window.prompt(t.reportReason);
            if (!reason) return;
            const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: gift.publicSlug, reason }) }).catch(() => null);
            if (res?.ok) { setReported(true); setSent(locale === "bn" ? "রিপোর্ট পাঠানো হয়েছে, ধন্যবাদ" : "Report sent, thank you"); }
          }}>
          <Icon name="flag" size={15} /> {reported ? (locale === "bn" ? "রিপোর্ট হয়েছে" : "Reported") : t.report}
        </button>
      )}

      {scene === 0 && (
        <>
          <span className="story-float-heart" style={{ right: 44, bottom: "46%" }} aria-hidden><Icon name="heart" size={30} /></span>
          <span className="story-float-heart gold" style={{ right: 96, bottom: "40%", animationDelay: "1.4s" }} aria-hidden><Icon name="heart" size={20} /></span>
          <div className="story-teaser" key="teaser">
            <span className="story-kick">{t.arrived}</span>
            <h2 className="story-huge">{gift.recipientName},<br /><span className="story-red">{t.forYou}</span></h2>
            <p className="story-teaser-sub">{tpl?.[locale].tagline}</p>
            <button type="button" className="btn story-open-btn" onClick={() => go(1)}>
              {t.tap} <Icon name="arrowR" size={18} />
            </button>
          </div>
        </>
      )}

      {scene === 1 && (
        <div className="story-panel" key="personal">
          <h3 className="story-panel-title">{gift.photoDataUrl ? t.moments : <>{gift.recipientName}, <span className="story-red">{locale === "bn" ? "শোনো" : "listen"}</span></>}</h3>
          {gift.photoDataUrl && (
            <div className="story-film" data-no-nav>
              {[{ pos: "center", cap: gift.recipientName }, { pos: "top", cap: tpl?.[locale].name ?? "" }, { pos: "bottom", cap: gift.senderName }].map((p, i) => (
                <figure key={i} className="story-pol">
                  <img src={gift.photoDataUrl} alt={i === 0 ? gift.recipientName : ""} loading="lazy" style={{ objectPosition: p.pos, background: "linear-gradient(135deg,#f7f1e3,#f2a00755)" }} />
                  <figcaption>{p.cap}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {showRecord && gift.voiceDataUrl && (
            <div style={{ marginTop: 14 }}>
              <VoicePlayer src={gift.voiceDataUrl} locale={locale} label={`${t.voiceFrom} · ${gift.senderName}`} onPlayingChange={setVoicePlaying} />
            </div>
          )}
          {showTts && (
            <button type="button" className={`story-listen${speaking ? " on" : ""}`} onClick={() => void toggleTts()} aria-pressed={speaking}>
              <Icon name={speaking ? "stop" : "volume"} size={20} /> {speaking ? t.stopListen : t.listen}
              <span className="story-listen-lang">{locale === "bn" ? "বার্তাটা পড়ে শোনাবে" : "Reads the message aloud"}</span>
            </button>
          )}
          {showTts && ttsError && <p role="alert" className="story-note">{t.ttsErr}</p>}
          {gift.music !== "none" && (
            <button type="button" className="story-music-chip" aria-pressed={sound} onClick={() => setSound(s => !s)}>
              <Icon name={sound ? "music" : "mute"} size={15} /> {sound ? t.musicOn : t.musicOff}
            </button>
          )}
          <blockquote className="story-hand">“{gift.message}”<footer>— {gift.senderName}</footer></blockquote>
        </div>
      )}

      {scene === 2 && (
        <div className="story-panel story-play" key="play">
          {audioBar}
          <span className="story-kick small">{playHeading}</span>
          {renderPlay()}
        </div>
      )}

      {scene === 3 && (
        <>
          <div className="story-reply-head" aria-hidden>
            {isMan
              ? (locale === "bn" ? <>মাফ করলে<br />শর্ত কী?</> : <>Forgiven?<br />Name your condition</>)
              : (locale === "bn" ? <>{gift.senderName}কে<br />কিছু বলো</> : <>Say something<br />to {gift.senderName}</>)}
          </div>
          <div className="story-panel" key="reply">
            {audioBar}
            <h3 className="story-panel-title" style={{ fontSize: 23 }}>{isMan ? t.pickCondition : t.pickReply}</h3>
            <div className="story-chips" data-no-nav>
              {chips.map(c => (
                <button key={c} type="button" className={`story-chip${chip === c ? " sel" : ""}`} aria-pressed={chip === c}
                  onClick={() => { setChip(c); setReply(c); }}>{c}</button>
              ))}
              <button type="button" className="story-chip" onClick={() => { setChip(""); setReply(""); replyRef.current?.focus(); }}>{t.writeOwn}</button>
            </div>
            <div className="story-reactions" data-no-nav>
              {REACTIONS.map(r => (
                <button key={r} type="button" className="story-react" aria-label={`React ${r}`} onClick={() => react(r)}>
                  <Icon name={r} size={24} />
                </button>
              ))}
            </div>
            {tpl?.reply && (
              <div className="story-reply-row" data-no-nav>
                <textarea ref={replyRef} rows={2} value={reply} aria-label={isMan ? t.condition : t.reply} maxLength={600}
                  placeholder={isMan ? (conditionOptions[0] || t.replyPh) : `${gift.senderName} — ${t.replyPh}`}
                  onChange={e => { setReply(e.target.value); setChip(""); }} />
                <button type="button" className="story-send" disabled={(!reply.trim() && !chip) || sendingReply} onClick={() => void sendReply()}>
                  {t.send} <Icon name="send" size={17} />
                </button>
              </div>
            )}
            <p className="story-note"><Icon name="bell" size={15} /> {t.notified(gift.senderName)}</p>
            {sent && <p role="status" className="story-sent"><Icon name="check" size={17} /> {sent}</p>}
            <div className="story-final-row" data-no-nav>
              <a className="btn sun" href={locale === "en" ? "/en" : "/"}>{t.back} <Icon name="gift" size={18} /></a>
              {!preview && (
                <button type="button" className="story-report" disabled={reported} onClick={async () => {
                  const reason = window.prompt(t.reportReason);
                  if (!reason) return;
                  const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: gift.publicSlug, reason }) }).catch(() => null);
                  if (res?.ok) { setReported(true); setSent(locale === "bn" ? "রিপোর্ট পাঠানো হয়েছে, ধন্যবাদ" : "Report sent, thank you"); }
                }}><Icon name="flag" size={14} /> {reported ? (locale === "bn" ? "রিপোর্ট হয়েছে" : "Reported") : t.report}</button>
              )}
            </div>
            {!preview && (claimed || me !== null) && (
              <div className="story-claim" data-no-nav>
                {claimed ? (
                  <>
                    <p className="story-sent" style={{ justifyContent: "flex-start", margin: 0 }}>
                      <Icon name="check" size={17} /> {t.saved}
                    </p>
                    <h4 className="story-thread-title">{t.threadTitle}</h4>
                    <div className="story-thread" aria-live="polite">
                      {thread === null
                        ? <p className="story-note" style={{ margin: 0 }}>…</p>
                        : thread.length === 0
                          ? <p className="story-note" style={{ margin: 0 }}>{t.threadEmpty}</p>
                          : thread.map(m => (
                            <p key={m.id} className={`story-bubble${m.mine ? " mine" : ""}`}>
                              <small>{m.mine ? t.you : gift.senderName}</small>{m.text}
                            </p>
                          ))}
                    </div>
                    <div className="story-reply-row">
                      <textarea rows={2} value={threadText} aria-label={t.threadTitle}
                        placeholder={t.threadPh} maxLength={1000}
                        onChange={e => setThreadText(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendThread(); } }} />
                      <button type="button" className="story-send" disabled={!threadText.trim() || threadBusy}
                        onClick={() => void sendThread()}>
                        {t.send} <Icon name="send" size={17} />
                      </button>
                    </div>
                    {threadError && <p role="alert" className="story-note">{t.threadErr}</p>}
                  </>
                ) : me?.user ? (
                  <>
                    <button type="button" className="story-claim-btn" disabled={claimBusy} onClick={() => void claimGift()}>
                      <Icon name="gift" size={19} /> {t.saveAccount}
                    </button>
                    {claimError && <p role="alert" className="story-note">{t.claimErr}</p>}
                  </>
                ) : (
                  <a className="story-claim-btn" href={`/login?next=${encodeURIComponent(`/g/${gift.publicSlug}`)}`}>
                    <Icon name="gift" size={19} /> {t.loginSave}
                  </a>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {scene > 0 && (
        <button type="button" className="story-nav prev" aria-label={t.prev} onClick={() => go(scene - 1)}><Icon name="arrowL" size={20} /></button>
      )}
      {scene > 0 && scene < 3 && (
        <button type="button" className="story-nav next" aria-label={t.next} onClick={() => go(scene + 1)}><Icon name="arrowR" size={20} /></button>
      )}
    </div>
  );

  function choiceButtons(yesLabel: string, labels: string[], onYes: () => void) {
    const noLabel = labels[Math.min(attempts, labels.length - 1)] || t.no;
    return (
      <div className="story-choice" data-no-nav>
        <button type="button" className="btn story-yes"
          style={{ transform: `scale(${1 + Math.min(attempts, 6) * 0.045})` }} onClick={onYes}>{yesLabel}</button>
        <button type="button" className="btn ghost no-btn" aria-label={noLabel}
          style={{ transform: `translate(${noPos.x}px,${noPos.y}px) scale(${Math.max(0.68, 1 - attempts * 0.05)})` }}
          onPointerEnter={e => { if (e.pointerType === "mouse") runaway(); }}
          onClick={e => { e.preventDefault(); runaway(); }}>{noLabel}</button>
      </div>
    );
  }

  function renderPlay() {
    const msg = <p className="story-play-msg">{gift.message}</p>;
    if (slug === "man-bhangano") return (<>
      {cfg.reason
        ? <div className="story-reason"><small>{t.reasonLabel}</small><p>{cfg.reason}</p></div>
        : msg}
      {cfg.reason && msg}
      {choiceButtons(t.forgive, noLabels, () => { celebrate(true); go(3); })}
    </>);
    if (slug === "will-you-be-mine") return (<>
      <p className="story-question">{cfg.question || gift.message}</p>
      {cfg.question && msg}
      {!done
        ? choiceButtons(cfg.yesLabel || t.yes,
            [cfg.noLabel || t.no, ...t.noEscalation.slice(1)],
            () => { celebrate(true); setDone(true); void event("choice", { choice: "yes" }); })
        : <p className="story-sent"><Icon name="heart" size={18} /> {t.saidYes}</p>}
    </>);
    if (slug === "birthday-countdown") {
      const age = num(cfg.age, 0, 1, 120);
      if (!cakeReady && remain !== null) {
        const s = Math.floor(remain / 1000);
        const cells: [number, string][] = [
          [Math.floor(s / 86400), t.days], [Math.floor(s / 3600) % 24, t.hours],
          [Math.floor(s / 60) % 60, t.mins], [s % 60, t.secs],
        ];
        return (<>
          <p className="story-play-msg">{t.cakeIn}…</p>
          <div className="story-countdown" aria-live="off">
            {cells.map(([v, label]) => (
              <span key={label} className="story-count-cell"><b>{String(v).padStart(2, "0")}</b><small>{label}</small></span>
            ))}
          </div>
          {msg}
          <p className="story-note" style={{ justifyContent: "center" }}>{t.comeBack}</p>
        </>);
      }
      if (!cakeReady) return <p className="story-count" key={count} aria-live="polite">{Math.max(count, 1)}</p>;
      const litSet = lit ?? new Set(Array.from({ length: candleCount }, (_, i) => i));
      const allOut = litSet.size === 0;
      return (<>
        {age > 0 && <p className="story-big-num">{age}{" "}<span>{t.years}</span></p>}
        <div className="story-cake" data-no-nav>
          <div className="story-candles">
            {Array.from({ length: candleCount }, (_, i) => (
              <button key={i} type="button" className={`story-candle${litSet.has(i) ? " lit" : ""}`}
                aria-label={`Candle ${i + 1}`} aria-pressed={!litSet.has(i)}
                onClick={() => {
                  const next = new Set(litSet);
                  if (next.has(i)) { next.delete(i); vibrate(10); } else next.add(i);
                  setLit(next);
                  if (next.size === 0) celebrate(true);
                }}>
                <span className="story-flame" aria-hidden />
                <span className="story-wick" aria-hidden />
              </button>
            ))}
          </div>
          <div className="story-cake-top" aria-hidden />
          <div className="story-cake-body" aria-hidden><Icon name="heart" size={26} /></div>
          <div className="story-cake-plate" aria-hidden />
        </div>
        {msg}
        {allOut
          ? <><p className="story-sent"><Icon name="sparkle" size={17} /> {t.allOut}</p>
              <button type="button" className="story-chip" style={{ marginTop: 10 }}
                onClick={() => setLit(null)}>{t.relight}</button></>
          : <p className="story-note" style={{ justifyContent: "center" }}>{t.blowCandles}</p>}
      </>);
    }
    if (slug === "best-person-award") return (<>
      {cfg.awardVariant && <span className="story-variant">{optionLabel(slug, "awardVariant", cfg.awardVariant, locale)}</span>}
      <div className={`story-spot${done ? " on" : ""}`} aria-hidden><Icon name="trophy" size={54} /></div>
      <p className="story-award">{cfg.awardTitle || playHeading}</p>
      <p className="story-award-name">{gift.recipientName}</p>
      {cfg.citation && <p className="story-citation">“{cfg.citation}”</p>}
      {msg}
      {!done
        ? <button type="button" className="btn" onClick={() => { setDone(true); celebrate(true); }}>{t.spotlight}</button>
        : <button type="button" className="btn sun" disabled={claimedLocal}
            onClick={() => { setClaimedLocal(true); celebrate(); void event("claimed"); }}>
            {claimedLocal ? t.claimed : t.claim}</button>}
    </>);
    if (slug === "open-when-letter") return (<>
      <div className={`story-envelope${openedLetter ? " open" : ""}`} data-no-nav>
        <div className="story-letter-paper">
          {openedLetter
            ? <div className="story-letter-inner">
                <p className="story-letter-title">{cfg.letterTitle || playHeading}</p>
                <p>{gift.message}</p>
                <p className="story-letter-sign">— {gift.senderName}</p>
              </div>
            : <span className="story-envelope-label">{cfg.openWhen || (locale === "bn" ? "মন খারাপ হলে খুলো" : "Open when you feel low")}</span>}
        </div>
        <div className="story-envelope-body" aria-hidden />
        <div className="story-envelope-flap" aria-hidden />
        {!openedLetter && <span className="story-wax" aria-hidden><Icon name="heart" size={20} /></span>}
      </div>
      {!openedLetter && <button type="button" className="btn" style={{ marginTop: 16 }}
        onClick={() => { setOpenedLetter(true); vibrate(14); }}>{t.openEnvelope}</button>}
    </>);
    if (slug === "promise-coupons") return (<>
      {msg}
      <div className="story-coupons" data-no-nav>
        {coupons.map((c, i) => (
          <button key={i} type="button" disabled={redeemed.has(i)} className={`story-coupon${redeemed.has(i) ? " torn" : ""}`}
            onClick={() => {
              const next = new Set(redeemed).add(i);
              setRedeemed(next); celebrate();
              void event("coupon_redeemed", { coupon: c.title });
              if (next.size === coupons.length) celebrate(true);
            }}>
            <Icon name="ticket" size={22} />
            <span className="story-coupon-text"><b>{c.title}</b>{c.note && <small>{c.note}</small>}</span>
            <small className="story-coupon-state">{redeemed.has(i) ? t.redeemed : t.redeem}</small>
          </button>
        ))}
      </div>
      {redeemed.size === coupons.length
        ? <p className="story-sent"><Icon name="check" size={17} /> {t.allRedeemed}</p>
        : cfg.couponExpiry && <p className="story-note" style={{ justifyContent: "center" }}>{cfg.couponExpiry}</p>}
    </>);
    if (slug === "scratch-surprise") return (<>
      {msg}
      <Scratch hint={cfg.scratchHint || t.scratch} revealLabel={t.revealAll}
        text={cfg.scratchHidden || gift.message} prizeLabel={cfg.prizeLabel}
        onReveal={() => { celebrate(true); void event("claimed", {}, true); }} />
    </>);
    if (slug === "funny-certificate") {
      const title = cfg.certTitle || cfg.awardTitle || playHeading;
      const grade = cfg.grade ? optionLabel(slug, "grade", cfg.grade, locale) : "";
      return (<>
        <div className="story-cert" data-no-nav>
          <button type="button" className={`story-seal${done ? " stamped" : ""}`} aria-label={t.sealTap}
            onClick={() => { if (!done) { setDone(true); celebrate(); } }}>
            {locale === "bn" ? "সনদ" : "CERT"}
          </button>
          {grade && <span className="story-grade">{grade}</span>}
          <p className="story-award">{title}</p>
          <p className="story-award-name">{gift.recipientName}</p>
          <p className="story-play-msg">{cfg.roastLine || gift.message}</p>
          {cfg.roastLine && msg}
          <p className="story-cert-from">{t.from} {gift.senderName} · {locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi"}</p>
        </div>
        <button type="button" className="btn ghost" style={{ marginTop: 14 }}
          onClick={() => downloadCert({ title, grade, roast: cfg.roastLine || gift.message, gift, locale })}>
          <Icon name="download" size={18} /> {t.download}
        </button>
      </>);
    }
    if (slug === "jar-of-reasons") return (<>
      <button type="button" className="story-jar" aria-label={t.pullNote} data-no-nav
        onClick={() => { if (step < reasons.length) { setStep(s => s + 1); vibrate(10); if (step + 1 === reasons.length) celebrate(); } }}>
        <Icon name="jar" size={64} />
        <span className="story-jar-count">{step}/{reasons.length}</span>
      </button>
      {reasons.slice(0, step).map((r, i) => <p key={i} className="story-note-card">{r}</p>)}
      {step < reasons.length
        ? <button type="button" className="btn sun" style={{ marginTop: 14 }}
            onClick={() => { setStep(s => s + 1); vibrate(10); if (step + 1 === reasons.length) celebrate(); }}>
            {t.pullNote} ({step}/{reasons.length})</button>
        : <>{msg}<p className="story-sent"><Icon name="heart" size={17} /> {t.jarDone}</p></>}
    </>);
    if (slug === "love-contract") {
      const allTicked = ticked.size >= clauses.length;
      return (<>
        <div className="story-clauses" data-no-nav>
          {clauses.map((c, i) => (
            <button key={i} type="button" className={`story-clause${ticked.has(i) ? " ticked" : ""}`}
              aria-pressed={ticked.has(i)} disabled={done}
              onClick={() => { const n = new Set(ticked); if (n.has(i)) n.delete(i); else n.add(i); setTicked(n); vibrate(8); }}>
              <span className="story-tick" aria-hidden>{ticked.has(i) && <Icon name="check" size={15} />}</span>
              <span><b>{i + 1}.</b> {c}</span>
            </button>
          ))}
        </div>
        {cfg.punishment && <p className="story-punishment"><Icon name="flag" size={15} /> {cfg.punishment}</p>}
        {msg}
        {!done
          ? <><button type="button" className="btn" style={{ marginTop: 12 }} disabled={!allTicked}
                onClick={() => { setDone(true); celebrate(true); void event("contract_accepted"); }}>
                <Icon name="check" size={18} /> {t.accept}</button>
              {!allTicked && <p className="story-note" style={{ justifyContent: "center" }}>{t.tickAll}</p>}</>
          : <p className="story-stamp">{t.accepted}</p>}
      </>);
    }
    if (slug === "eid-salami") return (<>
      {cfg.salamiFrom && <span className="story-variant">{t.salamiFrom(optionLabel(slug, "salamiFrom", cfg.salamiFrom, locale))}</span>}
      <div className={`story-envelope salami${openedLetter ? " open" : ""}`} data-no-nav>
        <div className="story-letter-paper">
          {openedLetter
            ? <div className="story-letter-inner">
                <p className="story-big-num">৳{num(cfg.amount, 500, 1, 100000).toLocaleString(locale === "bn" ? "bn-BD" : "en-US")}</p>
                {cfg.salamiNote && <p>{cfg.salamiNote}</p>}
              </div>
            : <span className="story-envelope-label">{locale === "bn" ? "ঈদ মোবারক" : "Eid Mubarak"}</span>}
        </div>
        <div className="story-envelope-body" aria-hidden />
        <div className="story-envelope-flap" aria-hidden />
        {!openedLetter && <span className="story-wax" aria-hidden><Icon name="moon" size={20} /></span>}
      </div>
      {msg}
      {!openedLetter
        ? <button type="button" className="btn" style={{ marginTop: 14 }} onClick={() => { setOpenedLetter(true); celebrate(true); }}>{t.openEnvelope}</button>
        : !done && <button type="button" className="btn sun" style={{ marginTop: 14 }}
            onClick={() => { setDone(true); void event("claimed"); }}>{t.takeSalami}</button>}
      {done && <p className="story-sent"><Icon name="check" size={17} /> {t.thanks}</p>}
    </>);
    if (slug === "falgun-card") {
      const color = FLOWER_COLORS[cfg.flower ?? ""] ?? FLOWER_COLORS.shimul;
      return (<>
        <div className={`story-bloom${done ? " on" : ""}`} style={{ color }} aria-hidden>
          {[0, 1, 2, 3, 4].map(i => <span key={i} style={{ transitionDelay: `${i * 110}ms` }}><Icon name="flower" size={44 + (i % 3) * 14} /></span>)}
        </div>
        {cfg.flower && <span className="story-variant">{optionLabel(slug, "flower", cfg.flower, locale)}</span>}
        {msg}
        {done && cfg.poem && <p className="story-poem">“{cfg.poem}”</p>}
        {!done && <button type="button" className="btn sun" style={{ marginTop: 12 }}
          onClick={() => { setDone(true); celebrate(); }}>{t.bloom}</button>}
      </>);
    }
    if (slug === "our-year-recap") {
      const counters = ([
        [t.fights, num(cfg.fights, -1, 0, 99999)],
        [t.laughs, num(cfg.laughs, -1, 0, 99999)],
        [t.daysTogether, num(cfg.daysTogether, -1, 0, 99999)],
      ] as [string, number][]).filter(([, v]) => v >= 0);
      const finished = step >= memories.length;
      return (<>
        <div className="story-recap" data-no-nav>
          {memories.map((m, i) => (
            <p key={i} className={i < step ? "in" : ""}>
              <span className="story-recap-month">{m.title || i + 1}</span>
              <span className="story-recap-text">{m.note || m.title}</span>
            </p>
          ))}
        </div>
        {!finished
          ? <button type="button" className="btn" style={{ marginTop: 12 }}
              onClick={() => { setStep(s => s + 1); vibrate(10); }}>{t.next} ({step}/{memories.length})</button>
          : <>
              {counters.length > 0 && (
                <div className="story-counters" data-no-nav>
                  {counters.map(([label, v]) => (
                    <span key={label} className="story-counter"><CountUp value={v} /><small>{label}</small></span>
                  ))}
                </div>)}
              {msg}
              <p className="story-sent"><Icon name="heart" size={17} /> {t.recapDone}</p>
              <button type="button" className="btn sun" style={{ marginTop: 10 }} disabled={claimedLocal}
                onClick={() => { setClaimedLocal(true); celebrate(); void event("claimed"); }}>
                {claimedLocal ? t.claimed : t.claim}</button>
            </>}
      </>);
    }
    if (slug === "fortune-teller") return (<>
      <button type="button" className={`story-crystal${step ? " shake" : ""}`} key={step} data-no-nav
        aria-label={cfg.shakePrompt || t.fortune}
        onClick={() => { setStep(s => s + 1); celebrate(); }}>
        <Icon name="crystal" size={72} />
      </button>
      <p className="story-play-msg" aria-live="polite">
        {step === 0 ? (cfg.shakePrompt || gift.message) : fortunes[(step - 1) % fortunes.length]}
      </p>
      {step > 0 && cfg.shakePrompt && gift.message && <p className="story-note" style={{ justifyContent: "center" }}>{gift.message}</p>}
      <button type="button" className="btn sun" style={{ marginTop: 12 }}
        onClick={() => { setStep(s => s + 1); celebrate(); }}>
        <Icon name="sparkle" size={18} /> {t.fortune}{step > 0 ? ` (${step})` : ""}
      </button>
      <p className="story-note" style={{ justifyContent: "center" }}>{t.shakeHint}</p>
    </>);
    if (slug === "gift-box") {
      const layers = [cfg.layer1, cfg.layer2, cfg.layer3].map((v, i) => v?.trim() || `${t.layer} ${i + 1}`);
      return (<>
        <div className="story-giftbox" aria-hidden style={{ transform: `scale(${1 + step * 0.07}) rotate(${step * -2}deg)` }}>
          <Icon name="box" size={step >= 3 ? 64 : 96} />
        </div>
        <div className="story-layers" data-no-nav>
          {layers.slice(0, step).map((text, i) => (
            <p key={i} className="story-layer-card"><small>{t.layer} {i + 1}</small>{text}</p>
          ))}
        </div>
        {step < 3
          ? <><p className="story-play-msg">{t.layer} {step + 1} / 3</p>
              <button type="button" className="btn" style={{ marginTop: 10 }}
                onClick={() => {
                  const n = step + 1; setStep(n); vibrate(12);
                  if (n >= 3) { celebrate(true); void event("claimed", {}, true); }
                }}>{t.openBox}</button></>
          : msg}
      </>);
    }
    // good-news-card (burst) + fallback
    return (<>
      {cfg.newsCategory && <span className="story-variant">{optionLabel(slug, "newsCategory", cfg.newsCategory, locale)}</span>}
      {cfg.headline && <p className="story-headline">{cfg.headline}</p>}
      {cfg.subHeadline && <p className="story-subheadline">{cfg.subHeadline}</p>}
      {msg}
      <button type="button" className="btn sun" style={{ marginTop: 12 }} onClick={() => celebrate(true)}>
        <Icon name="burst" size={19} /> {t.burstBtn}
      </button>
    </>);
  }
}

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    const start = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 900);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <b>{shown.toLocaleString()}</b>;
}

function Scratch({ hint, revealLabel, text, prizeLabel, onReveal }: {
  hint: string; revealLabel: string; text: string; prizeLabel?: string; onReveal: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const revealedRef = useRef(false);
  const reveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    onReveal();
  };
  useEffect(() => {
    const cv = ref.current, wrap = wrapRef.current;
    if (!cv || !wrap) return;
    const ctx = cv.getContext("2d", { willReadFrequently: true }); if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(240, wrap.clientWidth), h = 168;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e8c96a"); grad.addColorStop(.55, "#c9a83c"); grad.addColorStop(1, "#e8c96a");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgb(23 19 14 / .16)";
    for (let x = 8; x < w; x += 18) for (let y = 8; y < h; y += 18) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#17130e"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    let fontSize = 24;
    ctx.font = `800 ${fontSize}px sans-serif`;
    while (ctx.measureText(hint).width > w - 36 && fontSize > 13) {
      fontSize -= 2; ctx.font = `800 ${fontSize}px sans-serif`;
    }
    ctx.fillText(hint, w / 2, h / 2);
    let down = false; let last: { x: number; y: number } | null = null; let lastSample = 0;
    const pos = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) };
    };
    const erase = (p: { x: number; y: number }) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 46;
      ctx.beginPath();
      if (last) { ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); }
      else { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + .1, p.y + .1); }
      ctx.stroke();
      last = p;
    };
    const sample = () => {
      const now = Date.now();
      if (now - lastSample < 140) return;
      lastSample = now;
      try {
        const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let clear = 0, total = 0;
        for (let i = 3; i < data.length; i += 4 * 23) { total++; if (data[i] < 128) clear++; }
        if (total && clear / total > 0.45) reveal();
      } catch { /* sampling is best-effort; reveal button remains */ }
    };
    const onDown = (e: PointerEvent) => {
      down = true; last = null;
      try { cv.setPointerCapture(e.pointerId); } catch { /* older browsers */ }
      erase(pos(e)); sample();
    };
    const onMove = (e: PointerEvent) => { if (!down) return; e.preventDefault(); erase(pos(e)); sample(); };
    const onUp = () => { down = false; last = null; sample(); };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    return () => {
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hint]);
  return (
    <div data-no-nav>
      <div ref={wrapRef} style={{ position: "relative", height: 168, marginTop: 14 }}>
        <div className="story-scratch-under">{text}</div>
        <canvas ref={ref} aria-label={hint} aria-hidden={revealed}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%",
            border: "2.5px solid var(--ink,#17130e)", touchAction: "none", cursor: "grab",
            opacity: revealed ? 0 : 1, transition: "opacity .45s ease",
            pointerEvents: revealed ? "none" : "auto" }} />
      </div>
      {revealed && prizeLabel && <p className="story-prize"><Icon name="sparkle" size={16} /> {prizeLabel}</p>}
      {!revealed && <button type="button" className="story-chip" style={{ marginTop: 12 }} onClick={reveal}>{revealLabel}</button>}
    </div>
  );
}

function downloadCert({ title, grade, roast, gift, locale }: {
  title: string; grade: string; roast: string; gift: Gift; locale: Locale;
}) {
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 850;
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.fillStyle = "#faf3e7"; ctx.fillRect(0, 0, 1200, 850);
  ctx.strokeStyle = "#17130e"; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1128, 778);
  ctx.strokeStyle = "#e23a1e"; ctx.lineWidth = 4; ctx.strokeRect(58, 58, 1084, 734);
  ctx.fillStyle = "#17130e"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const fit = (text: string, weight: number, size: number, maxWidth: number) => {
    let s = size;
    ctx.font = `${weight} ${s}px sans-serif`;
    while (ctx.measureText(text).width > maxWidth && s > 22) { s -= 4; ctx.font = `${weight} ${s}px sans-serif`; }
    return s;
  };
  const wrap = (text: string, maxWidth: number, maxLines: number): string[] => {
    const words = text.split(/\s+/).filter(Boolean); const lines: string[] = []; let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
      else line = next;
      if (lines.length === maxLines) break;
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines;
  };
  // seal
  ctx.beginPath(); ctx.arc(600, 150, 62, 0, 7);
  ctx.fillStyle = "#e23a1e"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = "#17130e"; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "900 34px sans-serif";
  ctx.fillText(locale === "bn" ? "সনদ" : "CERT", 600, 152);
  ctx.fillStyle = "#17130e";
  fit(title, 800, 62, 980); ctx.fillText(title, 600, 272);
  if (grade) { ctx.fillStyle = "#e23a1e"; fit(grade, 800, 40, 700); ctx.fillText(grade, 600, 338); ctx.fillStyle = "#17130e"; }
  fit(gift.recipientName, 900, 96, 980); ctx.fillText(gift.recipientName, 600, 448);
  ctx.font = "400 40px sans-serif";
  wrap(roast, 940, 2).forEach((line, i) => ctx.fillText(line, 600, 548 + i * 52));
  ctx.font = "600 36px sans-serif";
  fit(`— ${gift.senderName} · ${locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi"}`, 600, 36, 980);
  ctx.fillText(`— ${gift.senderName} · ${locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi"}`, 600, 730);
  const a = document.createElement("a");
  a.href = cv.toDataURL("image/png"); a.download = "chotto-hashi-certificate.png"; a.click();
}
const STORY_CSS = `
.story-stage{--story-red:#e23a1e;--story-blue:#1d3fae;--story-gold:#f2a007;--story-paper:#faf3e7;--px:0;--py:0;
  position:relative;width:min(480px,100%);margin:0 auto;height:min(800px,calc(100dvh - 130px));min-height:min(540px,calc(100dvh - 110px));
  border:3px solid var(--ink,#17130e);box-shadow:10px 10px 0 var(--ink,#17130e);overflow:hidden;background:var(--story-paper);
  color:var(--ink,#17130e);text-align:left;isolation:isolate}
.story-stage.story-preview{height:560px;min-height:560px;box-shadow:8px 8px 0 var(--ink,#17130e)}
.story-bg{position:absolute;inset:-16px;width:calc(100% + 32px);height:calc(100% + 32px);object-fit:cover;
  transform:translate(calc(var(--px)*-8px),calc(var(--py)*-8px)) scale(1.04);transition:transform .35s ease-out}
.story-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgb(23 19 14/.44),transparent 26%,transparent 50%,rgb(23 19 14/.74) 97%)}
.story-grain{position:absolute;inset:0;opacity:.26;background-image:radial-gradient(rgb(23 19 14/.45) 1px,transparent 1.4px);
  background-size:7px 7px;mix-blend-mode:multiply;pointer-events:none;z-index:3}
.story-progress{position:absolute;z-index:8;top:14px;left:16px;right:16px;display:flex;gap:6px}
.story-progress i{flex:1;height:6px;background:rgb(23 19 14/.45);border:1px solid rgb(23 19 14/.35);overflow:hidden}
.story-progress i b{display:block;height:100%;width:0;background:var(--story-paper)}
.story-progress i.done b{width:100%}
.story-progress i.now b{width:100%}
.story-sender{position:absolute;z-index:8;top:32px;left:16px;display:flex;align-items:center;gap:9px;color:#fff;
  text-shadow:0 1px 6px rgb(0 0 0/.55);max-width:calc(100% - 152px)}
.story-avatar{flex:0 0 40px;width:40px;height:40px;border-radius:50%;border:2.5px solid var(--story-paper);
  background:var(--story-red);display:grid;place-items:center;font-family:var(--font-display),serif;font-weight:900;
  font-size:19px;color:#fff;box-shadow:3px 3px 0 rgb(23 19 14/.8)}
.story-sender-name{display:block;font-weight:700;font-size:16px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.story-sender-sub{display:block;font-size:12.5px;opacity:.94;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.story-logo{position:absolute;z-index:8;top:32px;right:16px;font-family:var(--font-display),serif;font-weight:900;font-size:17px;
  background:var(--story-paper);border:2px solid var(--ink,#17130e);padding:2px 9px;box-shadow:3px 3px 0 var(--ink,#17130e)}
.story-logo b{color:var(--story-red)}
.story-float-heart{position:absolute;z-index:4;color:var(--story-red);animation:story-rise 5s ease-in infinite;
  transform:translate(calc(var(--px)*14px),calc(var(--py)*10px))}
.story-float-heart.gold{color:var(--story-gold)}
@keyframes story-rise{0%{margin-bottom:0;opacity:0}25%{opacity:1}100%{margin-bottom:150px;opacity:0}}
.story-burst-heart{position:absolute;z-index:5;color:var(--story-red);pointer-events:none;animation:story-burst 1.6s ease-out forwards}
@keyframes story-burst{0%{transform:translateY(0) scale(.6) rotate(-8deg);opacity:0}20%{opacity:1}
  100%{transform:translateY(-190px) scale(1.15) rotate(14deg);opacity:0}}
.story-teaser{position:absolute;z-index:6;left:20px;right:20px;bottom:52px;color:#fff;
  transform:translate(calc(var(--px)*5px),calc(var(--py)*4px));animation:story-in .55s cubic-bezier(.22,1,.36,1) both}
@keyframes story-in{from{opacity:0;translate:0 26px}to{opacity:1;translate:0 0}}
.story-kick{display:inline-block;background:var(--story-gold);color:var(--ink,#17130e);border:2px solid var(--ink,#17130e);
  box-shadow:4px 4px 0 var(--ink,#17130e);font-weight:700;padding:3px 12px;transform:rotate(-1.5deg);font-size:14px}
.story-kick.small{font-size:13px;margin-bottom:12px}
.story-huge{font-family:var(--font-display),serif;font-weight:900;font-size:clamp(36px,12vw,64px);line-height:1.05;
  margin:14px 0 8px;text-shadow:4px 4px 0 rgb(23 19 14/.85);overflow-wrap:anywhere}
.story-red{color:var(--story-red)}
.story-teaser .story-red{color:#ff5a3c}
.story-teaser-sub{font-size:20px;font-weight:600;text-shadow:0 2px 8px rgb(0 0 0/.65);margin:0 0 20px}
.story-open-btn{font-size:1.08rem;padding:14px 26px}
.story-panel{position:absolute;z-index:6;left:16px;right:16px;bottom:30px;max-height:calc(100% - 132px);overflow-y:auto;overflow-x:hidden;
  background:var(--story-paper);border:2.5px solid var(--ink,#17130e);box-shadow:8px 8px 0 var(--ink,#17130e);
  padding:18px 16px 16px;animation:story-in .5s cubic-bezier(.22,1,.36,1) both;scrollbar-width:thin}
.story-panel-title{font-family:var(--font-display),serif;font-weight:900;font-size:27px;line-height:1.15;margin:0;overflow-wrap:anywhere}
.story-film{display:flex;gap:10px;margin:14px -2px 4px;overflow:hidden;padding:4px 2px 8px}
.story-pol{flex:1 1 0;min-width:0;background:#fff;border:2px solid var(--ink,#17130e);padding:5px 5px 22px;margin:0;
  box-shadow:4px 4px 0 rgb(23 19 14/.85);position:relative}
.story-pol img{width:100%;height:104px;object-fit:cover;display:block}
.story-pol figcaption{position:absolute;bottom:2px;left:2px;right:2px;text-align:center;
  font-family:"Caveat","Segoe Script",cursive;font-size:15px;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.story-pol:nth-child(1){transform:rotate(-3deg)}.story-pol:nth-child(2){transform:rotate(2deg) translateY(4px)}
.story-pol:nth-child(3){transform:rotate(-1.5deg)}
.story-listen{display:flex;align-items:center;gap:10px;width:100%;margin-top:14px;background:#fff;color:var(--ink,#17130e);
  border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-red);padding:12px 14px;cursor:pointer;
  font-family:var(--font-display),serif;font-weight:900;font-size:19px;text-align:left}
.story-listen.on{background:var(--story-red);color:#fff}
.story-listen-lang{font-family:var(--font-body),sans-serif;font-weight:600;font-size:13px;opacity:.75;margin-left:auto;text-align:right}
.story-music-chip{display:inline-flex;align-items:center;gap:8px;margin-top:12px;background:var(--ink,#17130e);
  color:var(--story-paper);padding:6px 13px;font-size:13.5px;font-weight:600;border:2px solid var(--ink,#17130e);
  box-shadow:4px 4px 0 var(--story-gold);cursor:pointer;font-family:var(--font-body),sans-serif;min-height:44px}
.story-hand{margin:14px 0 2px;font-family:"Caveat","Segoe Script",cursive;font-size:24px;line-height:1.32;color:#33302a;
  transform:rotate(-.6deg);white-space:pre-wrap;overflow-wrap:anywhere}
.story-hand footer{font-size:20px;text-align:right}
.story-play{text-align:center}
.story-play-msg{font-size:1.18rem;font-weight:600;white-space:pre-wrap;margin:8px 0;overflow-wrap:anywhere}
.story-choice{display:flex;gap:14px;justify-content:center;align-items:center;margin-top:18px;min-height:118px;flex-wrap:wrap;padding:10px 26px;overflow:hidden}
.story-count{font-family:var(--font-display),serif;font-size:6rem;font-weight:900;line-height:1;color:var(--story-red);
  text-shadow:4px 4px 0 var(--ink,#17130e);margin:14px 0;animation:pop .45s cubic-bezier(.34,1.56,.64,1)}
.story-big-num{font-family:var(--font-display),serif;font-size:3.2rem;font-weight:900;line-height:1.05;margin:8px 0;color:var(--story-blue)}
.story-big-num span{font-size:1.2rem;color:var(--ink,#17130e);margin-left:.28em}
.story-spot{display:grid;place-items:center;width:118px;height:118px;margin:6px auto 10px;border-radius:50%;
  border:2.5px dashed var(--ink,#17130e);color:var(--story-gold);opacity:.45;transition:all .5s}
.story-spot.on{opacity:1;background:radial-gradient(circle,#fff3cf,var(--story-gold));box-shadow:0 0 0 10px rgb(242 160 7/.3),6px 6px 0 var(--ink,#17130e)}
.story-award{font-family:var(--font-display),serif;font-weight:900;font-size:1.35rem;margin:6px 0 0;overflow-wrap:anywhere}
.story-award-name{font-family:var(--font-display),serif;font-weight:900;font-size:clamp(1.55rem,8vw,2.1rem);line-height:1.12;margin:2px 0;color:var(--story-red);overflow-wrap:anywhere}
.story-envelope{position:relative;width:min(320px,92%);height:216px;margin:22px auto 4px;perspective:700px}
.story-letter-paper{position:absolute;left:5%;right:5%;top:6px;bottom:12px;background:#fff;border:2px solid var(--ink,#17130e);
  padding:16px 14px;display:flex;flex-direction:column;text-align:center;z-index:1;transition:transform .65s cubic-bezier(.22,1,.36,1);
  overflow-y:auto;font-weight:600;white-space:pre-wrap}
.story-letter-sign{font-family:"Caveat",cursive;font-size:21px}
.story-envelope.open .story-letter-paper{transform:translateY(-38px)}
.story-envelope-body{position:absolute;inset:auto 0 0 0;height:64%;background:var(--story-paper);border:2.5px solid var(--ink,#17130e);
  z-index:2;clip-path:polygon(0 18%,50% 62%,100% 18%,100% 100%,0 100%)}
.story-envelope-flap{position:absolute;left:0;right:0;top:12%;height:52%;background:var(--story-gold);
  border:2.5px solid var(--ink,#17130e);clip-path:polygon(0 0,100% 0,50% 100%);z-index:3;transform-origin:top;
  transition:transform .6s cubic-bezier(.22,1,.36,1)}
.story-envelope.open .story-envelope-flap{transform:rotateX(178deg);z-index:0}
.story-envelope.salami .story-envelope-flap{background:#0e9f6e}
.story-wax{position:absolute;z-index:4;left:50%;top:52%;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:50%;
  background:var(--story-red);color:#fff;border:2.5px solid var(--ink,#17130e);display:grid;place-items:center;
  box-shadow:3px 3px 0 var(--ink,#17130e)}
.story-coupons{display:grid;gap:10px;margin-top:14px}
.story-coupon{display:flex;align-items:center;gap:12px;background:#fff;border:2.5px dashed var(--ink,#17130e);
  padding:13px 14px;cursor:pointer;font-family:var(--font-display),serif;font-weight:800;font-size:1.02rem;text-align:left;
  box-shadow:4px 4px 0 var(--story-blue);color:var(--ink,#17130e)}
.story-coupon span{flex:1}.story-coupon small{font-family:var(--font-body),sans-serif;font-weight:700;color:var(--story-red)}
.story-coupon.torn{opacity:.55;transform:rotate(-1deg);box-shadow:none;cursor:default}
.story-coupon.torn span{text-decoration:line-through}
.story-scratch-under{position:absolute;inset:0;display:grid;place-items:center;padding:16px;font-weight:800;font-size:1.1rem;
  background:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-gold);white-space:pre-wrap;text-align:center}
.story-cert{border:3px solid var(--ink,#17130e);outline:2px solid var(--story-red);outline-offset:-12px;padding:26px 16px 18px;background:#fffdf7}
.story-seal{width:84px;height:84px;cursor:pointer;font-size:1rem;border-radius:50%;background:var(--story-red);border:3px solid var(--ink,#17130e);
  display:grid;place-items:center;color:#fff;font-family:var(--font-display),serif;font-weight:900;margin:0 auto 8px;
  box-shadow:4px 4px 0 var(--ink,#17130e);transform:rotate(-7deg)}
.story-cert-from{color:var(--muted,#5c554b);font-weight:600;margin:8px 0 0}
.story-jar{color:var(--story-blue);display:grid;place-items:center;margin:4px auto;background:none;border:none;cursor:pointer;padding:6px;position:relative}
.story-note-card{background:#fff;border:2px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-gold);
  padding:11px 14px;margin:10px auto 0;max-width:340px;font-weight:700;animation:pop .4s cubic-bezier(.34,1.56,.64,1)}
.story-clauses{text-align:left;display:grid;gap:8px;margin-top:6px}

.story-stamp{display:inline-block;margin-top:14px;border:3px solid var(--story-red);color:var(--story-red);
  font-family:var(--font-display),serif;font-weight:900;padding:6px 16px;transform:rotate(-4deg);font-size:1.05rem}
.story-bloom{display:flex;justify-content:center;align-items:flex-end;gap:4px;min-height:92px;color:var(--story-red)}
.story-bloom span{transform:scale(.25) translateY(26px);opacity:.25;transition:all .55s cubic-bezier(.34,1.56,.64,1)}
.story-bloom span:nth-child(2n){color:var(--story-gold)}.story-bloom span:nth-child(3n){color:#ff7ab8}
.story-bloom.on span{transform:scale(1) translateY(0);opacity:1}
.story-recap{text-align:left;display:grid;gap:9px;margin-top:8px}
.story-recap p{display:flex;gap:12px;align-items:center;background:#fff;border:2px solid var(--ink,#17130e);
  padding:10px 13px;margin:0;font-weight:700;opacity:.28;transform:translateX(14px);transition:all .45s}
.story-recap p.in{opacity:1;transform:none;box-shadow:4px 4px 0 var(--story-blue)}

.story-crystal{color:#7c4dff;display:grid;place-items:center;margin:6px auto;background:none;border:none;cursor:pointer;padding:6px}
.story-crystal.shake{animation:story-shake .5s ease-in-out}
@keyframes story-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg) translateX(-5px)}75%{transform:rotate(7deg) translateX(5px)}}
.story-giftbox{color:var(--story-red);display:grid;place-items:center;margin:10px 0;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.story-headline{font-family:var(--font-display),serif;font-weight:900;font-size:clamp(1.8rem,9vw,2.3rem);line-height:1.12;margin:6px 0;color:var(--story-blue);overflow-wrap:anywhere}
.story-reply-head{position:absolute;z-index:6;left:66px;right:20px;top:104px;font-family:var(--font-display),serif;
  font-weight:900;font-size:clamp(34px,10vw,44px);line-height:1.12;color:#fff;text-shadow:3px 3px 0 rgb(23 19 14/.85);
  animation:story-in .5s cubic-bezier(.22,1,.36,1) both;overflow-wrap:anywhere}
.story-chips{display:flex;flex-wrap:wrap;gap:9px;margin:14px 0 4px}
.story-chip{border:2.5px solid var(--ink,#17130e);background:#fff;padding:10px 14px;min-height:44px;font-weight:700;font-size:15px;
  box-shadow:4px 4px 0 var(--ink,#17130e);cursor:pointer;font-family:var(--font-body),sans-serif;color:var(--ink,#17130e)}
.story-chip:nth-child(2){box-shadow:4px 4px 0 var(--story-blue)}
.story-chip.sel{background:var(--story-gold);transform:rotate(-1deg)}
.story-reactions{display:flex;gap:10px;margin-top:14px}
.story-react{width:48px;height:48px;border-radius:50%;background:#fff;border:2.5px solid var(--ink,#17130e);
  display:grid;place-items:center;cursor:pointer;color:var(--story-red);box-shadow:3px 3px 0 var(--ink,#17130e);padding:0}
.story-react:nth-child(2){color:var(--story-gold)}.story-react:nth-child(3){color:#ff7ab8}.story-react:nth-child(4){color:var(--story-blue)}
.story-react:active{transform:scale(1.18) rotate(-6deg)}
.story-reply-row{display:flex;gap:9px;margin-top:14px;align-items:stretch}
.story-reply-row textarea{flex:1;resize:none;border:2.5px solid var(--ink,#17130e);background:#fff;padding:11px 13px;
  font-size:15.5px;border-radius:0;font-family:var(--font-body),sans-serif;min-width:0}
.story-send{background:var(--story-red);color:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);
  font-weight:800;padding:0 18px;font-size:16px;font-family:var(--font-display),serif;cursor:pointer;flex:0 0 auto;white-space:nowrap;
  display:inline-flex;align-items:center;gap:7px}
.story-send:disabled{opacity:.5;cursor:not-allowed}
.story-note{margin:11px 0 0;font-size:13.5px;font-weight:600;color:#5c554b;display:flex;align-items:center;gap:7px}
.story-sent{display:flex;align-items:center;justify-content:center;gap:7px;font-weight:800;margin:12px 0 0;color:#0e7a52}
.story-final-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:16px}
.story-report{margin-left:auto;display:inline-flex;gap:6px;align-items:center;background:none;border:none;cursor:pointer;
  font-weight:700;color:#5c554b;font-family:var(--font-body),sans-serif;font-size:14px;padding:10px 6px;min-height:44px}
.story-nav{position:absolute;z-index:8;top:88px;width:44px;height:44px;border-radius:50%;border:2.5px solid var(--ink,#17130e);
  background:var(--story-paper);color:var(--ink,#17130e);display:grid;place-items:center;cursor:pointer;
  box-shadow:3px 3px 0 var(--ink,#17130e);padding:0;opacity:.92}
.story-nav.prev{left:10px}.story-nav.next{right:10px}
@media(max-width:560px){.story-stage{height:min(800px,calc(100dvh - 96px));min-height:540px;box-shadow:6px 6px 0 var(--ink,#17130e)}
  .story-panel{bottom:18px;left:12px;right:12px}}
.story-preview .story-reply-head{top:86px;font-size:31px;left:66px}
.story-audio-bar{display:flex;gap:9px;flex-wrap:wrap;margin-bottom:14px}
.story-play .story-audio-bar{justify-content:center}
.story-audio-btn{display:inline-flex;align-items:center;gap:7px;min-height:44px;background:#fff;color:var(--ink,#17130e);
  border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-red);padding:8px 14px;cursor:pointer;
  font-family:var(--font-display),serif;font-weight:900;font-size:15px;white-space:nowrap}
.story-audio-btn.on{background:var(--story-red);color:#fff}
.story-audio-btn.dark{background:var(--ink,#17130e);color:var(--story-paper);box-shadow:4px 4px 0 var(--story-gold);
  font-family:var(--font-body),sans-serif;font-weight:700;font-size:13.5px}
.story-claim{margin-top:18px;border-top:2.5px dashed var(--ink,#17130e);padding-top:16px}
.story-claim-btn{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:var(--story-blue);
  color:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--ink,#17130e);padding:13px 16px;cursor:pointer;
  font-family:var(--font-display),serif;font-weight:900;font-size:1.02rem;text-decoration:none;text-align:center}
.story-claim-btn:disabled{opacity:.55;cursor:wait}
.story-thread-title{font-family:var(--font-display),serif;font-weight:900;font-size:19px;margin:14px 0 10px}
.story-thread{display:grid;gap:9px;max-height:240px;overflow-y:auto;padding:2px;scrollbar-width:thin}
.story-bubble{margin:0;max-width:86%;justify-self:start;background:#fff;border:2px solid var(--ink,#17130e);
  box-shadow:3px 3px 0 var(--story-blue);padding:8px 12px;font-weight:600;white-space:pre-wrap;overflow-wrap:break-word}
.story-bubble.mine{justify-self:end;background:var(--story-gold);box-shadow:3px 3px 0 var(--story-red)}
.story-bubble small{display:block;font-size:11.5px;font-weight:800;opacity:.65;margin-bottom:2px}
@media(prefers-reduced-motion:reduce){
  .story-bg,.story-teaser,.story-panel,.story-reply-head{animation:none;transform:none;transition:none}
  .story-float-heart,.story-burst-heart{animation:none;opacity:0}
  .story-progress i.now b{animation:none;width:100%}
  .story-envelope-flap,.story-letter-paper,.story-bloom span,.story-recap p,.no-btn,.story-yes,.story-flame{transition:none}
  .story-candle.lit .story-flame,.story-seal.stamped{animation:none}
}

.story-sender-text{min-width:0}
.story-yes{transition:transform .25s cubic-bezier(.34,1.56,.64,1);position:relative;z-index:2;overflow-wrap:anywhere}
.no-btn{transition:transform .28s cubic-bezier(.34,1.56,.64,1);position:relative;z-index:1;overflow-wrap:anywhere;touch-action:manipulation}
.story-reason{background:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:5px 5px 0 var(--story-red);
  padding:13px 15px;margin-top:6px;transform:rotate(-.7deg)}
.story-reason small{font-weight:800;color:var(--story-red);letter-spacing:.02em}
.story-reason p{margin:4px 0 0;font-weight:700;font-size:1.12rem;white-space:pre-wrap;overflow-wrap:anywhere}
.story-question{font-family:var(--font-display),serif;font-weight:900;font-size:clamp(1.6rem,8.5vw,2.2rem);
  line-height:1.16;margin:8px 0;color:var(--story-blue);overflow-wrap:anywhere;white-space:pre-wrap}
.story-variant{display:inline-block;background:var(--story-blue);color:#fff;border:2px solid var(--ink,#17130e);
  box-shadow:3px 3px 0 var(--ink,#17130e);font-weight:800;padding:3px 12px;transform:rotate(-1.2deg);
  margin-bottom:10px;overflow-wrap:anywhere;max-width:100%}
.story-citation{font-style:italic;font-weight:600;color:#5c554b;margin:6px auto 0;max-width:340px;overflow-wrap:anywhere}
.story-envelope-label{margin:auto;font-family:var(--font-display),serif;font-weight:900;font-size:1.15rem;line-height:1.35;
  color:var(--story-blue);overflow-wrap:anywhere;padding:10px 14px 34px;max-width:100%}
.story-letter-inner{margin:auto;width:100%}
.story-letter-inner p{white-space:pre-wrap;overflow-wrap:anywhere}
.story-letter-title{font-family:var(--font-display),serif;font-weight:900;font-size:1.3rem;color:var(--story-red);margin:0 0 8px}
.story-coupon-text{flex:1;min-width:0;display:grid;gap:1px}
.story-coupon-text b{overflow-wrap:anywhere}
.story-coupon-text small{font-family:var(--font-body),sans-serif;font-weight:600;color:#5c554b;overflow-wrap:anywhere}
.story-coupon-state{flex:0 0 auto}
.story-prize{display:inline-flex;align-items:center;gap:7px;margin-top:13px;background:var(--story-gold);
  border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--ink,#17130e);font-weight:900;
  padding:7px 14px;transform:rotate(-1deg);overflow-wrap:anywhere;animation:pop .45s cubic-bezier(.34,1.56,.64,1)}
.story-scratch-under{overflow-wrap:anywhere}
.story-grade{display:inline-block;background:var(--story-blue);color:#fff;border:2px solid var(--ink,#17130e);
  box-shadow:3px 3px 0 var(--ink,#17130e);font-weight:900;padding:2px 12px;transform:rotate(1.5deg);margin-bottom:6px}
.story-seal.stamped{animation:story-stamp .45s cubic-bezier(.34,1.56,.64,1)}
@keyframes story-stamp{0%{transform:rotate(-7deg) scale(1.7);opacity:.4}100%{transform:rotate(-7deg) scale(1);opacity:1}}
.story-jar-count{position:absolute;right:-4px;bottom:0;background:var(--story-gold);border:2px solid var(--ink,#17130e);
  font-weight:900;font-size:13px;padding:1px 8px;box-shadow:2.5px 2.5px 0 var(--ink,#17130e)}
.story-note-card{overflow-wrap:anywhere;white-space:pre-wrap}
.story-report-top{position:absolute;z-index:9;right:14px;top:104px;display:inline-flex;align-items:center;gap:6px;
  min-height:44px;padding:8px 14px;background:rgb(255 253 246/.94);color:#5c554b;border:2px solid var(--ink,#17130e);
  box-shadow:3px 3px 0 var(--ink,#17130e);font-family:var(--font-body),sans-serif;font-weight:800;font-size:13.5px;cursor:pointer}
.story-report-top:disabled{opacity:.75;cursor:default}
.story-bg{background:linear-gradient(160deg,#f7f1e3,#f6d9a8)}
.story-clause{display:flex;gap:11px;align-items:flex-start;text-align:left;background:#fff;border:2px solid var(--ink,#17130e);
  padding:11px 13px;font-weight:600;box-shadow:3px 3px 0 var(--story-blue);cursor:pointer;color:var(--ink,#17130e);
  font-family:var(--font-body),sans-serif;font-size:1rem;overflow-wrap:anywhere;width:100%}
.story-clause.ticked{background:#e9f7ee;box-shadow:3px 3px 0 #0e9f6e}
.story-clause:disabled{cursor:default;opacity:.85}
.story-tick{flex:0 0 24px;width:24px;height:24px;border:2.5px solid var(--ink,#17130e);background:#fff;
  display:grid;place-items:center;color:#0e7a52;margin-top:1px}
.story-clause.ticked .story-tick{background:var(--story-gold)}
.story-punishment{display:flex;align-items:center;justify-content:center;gap:7px;margin:13px 0 0;font-weight:800;
  color:var(--story-red);overflow-wrap:anywhere}
.story-poem{font-family:"Caveat","Segoe Script",cursive;font-size:25px;line-height:1.3;color:#33302a;
  margin:12px auto 0;max-width:350px;overflow-wrap:anywhere;animation:story-in .5s both}
.story-recap-month{flex:0 0 auto;min-width:52px;text-align:center;background:var(--story-gold);
  border:2px solid var(--ink,#17130e);font-family:var(--font-display),serif;font-weight:900;
  padding:4px 8px;overflow-wrap:anywhere}
.story-recap-text{flex:1;min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
.story-counters{display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap}
.story-counter{background:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-blue);
  padding:9px 14px;display:grid;gap:0;min-width:86px}
.story-counter b{font-family:var(--font-display),serif;font-weight:900;font-size:1.7rem;line-height:1.05;color:var(--story-red)}
.story-counter small{font-weight:700;color:#5c554b}
.story-layers{display:grid;gap:9px;margin-top:8px}
.story-layer-card{background:#fff;border:2.5px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-gold);
  padding:11px 14px;margin:0;font-weight:700;overflow-wrap:anywhere;white-space:pre-wrap;
  animation:pop .4s cubic-bezier(.34,1.56,.64,1)}
.story-layer-card small{display:block;font-weight:800;color:var(--story-red);margin-bottom:2px}
.story-subheadline{font-size:1.15rem;font-weight:700;color:#5c554b;margin:2px 0 0;overflow-wrap:anywhere}
.story-countdown{display:flex;gap:9px;justify-content:center;margin:14px 0 4px;flex-wrap:wrap}
.story-count-cell{background:var(--ink,#17130e);color:var(--story-paper);border:2.5px solid var(--ink,#17130e);
  box-shadow:4px 4px 0 var(--story-red);padding:9px 0 7px;min-width:64px;display:grid;gap:0}
.story-count-cell b{font-family:var(--font-display),serif;font-weight:900;font-size:1.9rem;line-height:1}
.story-count-cell small{font-weight:700;opacity:.75}
.story-cake{margin:10px auto 2px;width:min(280px,92%)}
.story-candles{display:flex;justify-content:center;align-items:flex-end;gap:2px;min-height:58px;flex-wrap:nowrap}
.story-candle{position:relative;width:22px;height:52px;background:none;border:none;cursor:pointer;padding:0;flex:0 1 22px}
.story-candle::after{content:"";position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:9px;height:30px;
  background:repeating-linear-gradient(45deg,#fff 0 5px,var(--story-red) 5px 10px);
  border:1.8px solid var(--ink,#17130e)}
.story-wick{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);width:2.5px;height:7px;background:var(--ink,#17130e)}
.story-flame{position:absolute;left:50%;bottom:36px;transform:translateX(-50%) scale(0);width:13px;height:19px;
  background:radial-gradient(circle at 50% 72%,#fff3cf 0 26%,var(--story-gold) 48%,#f2760a 78%,transparent 82%);
  border-radius:50% 50% 50% 50%/62% 62% 38% 38%;transition:transform .22s ease;transform-origin:50% 100%}
.story-candle.lit .story-flame{transform:translateX(-50%) scale(1);animation:story-flicker .9s ease-in-out infinite alternate}
@keyframes story-flicker{from{transform:translateX(-54%) scale(.94) rotate(-2.5deg)}to{transform:translateX(-46%) scale(1.06) rotate(2.5deg)}}
.story-cake-top{height:17px;background:#ff7ab8;border:2.5px solid var(--ink,#17130e);border-radius:9px 9px 0 0;margin:0 12px}
.story-cake-body{height:62px;background:linear-gradient(180deg,#fff3cf,#ffd9a8);border:2.5px solid var(--ink,#17130e);
  border-top:none;display:grid;place-items:center;color:var(--story-red)}
.story-cake-plate{height:11px;background:var(--story-blue);border:2.5px solid var(--ink,#17130e);margin:0 -8px;box-shadow:4px 4px 0 rgb(23 19 14/.55)}
.story-btn:disabled,.story-play .btn:disabled{opacity:.55;cursor:default}
@media(max-width:380px){
  .story-panel{left:10px;right:10px;padding:15px 12px 13px}
  .story-nav{width:44px;height:44px;top:82px}
  .story-pol img{height:84px}
  .story-count{font-size:4.6rem}
  .story-sender{max-width:calc(100% - 128px)}
  .story-huge{font-size:34px}
  .story-count-cell{min-width:56px}
  .story-count-cell b{font-size:1.55rem}
  .story-big-num{font-size:2.5rem}
  .story-choice{min-height:104px;gap:10px}
  .story-envelope{height:178px}
  .story-reply-head{top:96px}
  .story-counter{min-width:76px;padding:8px 10px}
}
.story-panel{padding-bottom:calc(16px + env(safe-area-inset-bottom))}
@media(max-height:560px) and (orientation:landscape){
  .story-stage{height:calc(100dvh - 78px);min-height:0;width:min(640px,100%)}
  .story-stage.story-preview{height:min(560px,calc(100dvh - 40px));min-height:0}
  .story-teaser{bottom:24px}
  .story-huge{font-size:clamp(30px,7vh,44px)}
  .story-panel{bottom:12px;max-height:calc(100% - 104px)}
  .story-reply-head{top:88px;font-size:28px}
  .story-envelope{height:158px;margin-top:12px}
  .story-count{font-size:4rem;margin:6px 0}
}
`;
