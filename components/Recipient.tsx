"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Gift, Locale } from "@chotto/core";
import { templateBySlug } from "@chotto/core";
import { Confetti, Icon, VoicePlayer, speak, stopSpeech, useMusic, useReducedMotion, useTtsAvailable, vibrate, type VoiceMode } from "./ui";
import Image from "next/image";
import { artFor } from "../lib/art";

const L = {
  bn: { tap: "খুলতে ট্যাপ করো", from: "পাঠিয়েছে", reply: "উত্তর পাঠাও", send: "পাঠাও", thanks: "পাঠানো হয়েছে",
    back: "তুমিও একটা ফ্রি পাঠাও", report: "রিপোর্ট", yes: "হ্যাঁ", no: "না", forgive: "মাফ করলাম",
    condition: "আমার শর্ত", claim: "অ্যাওয়ার্ড নিলাম", redeem: "কুপন ছিঁড়লাম", redeemed: "ছেঁড়া হয়ে গেছে", accept: "মেনে নিলাম",
    accepted: "চুক্তি মেনে নেওয়া হয়েছে", scratch: "ঘষে দেখো", revealAll: "পুরোটা দেখো", fortune: "ভাগ্য শোনো",
    download: "ছবি ডাউনলোড", listen: "শুনো", stopListen: "থামাও", voiceFrom: "গলার আওয়াজ",
    musicOn: "পেছনে বাজছে হালকা সুর · বন্ধ করতে ট্যাপ", musicOff: "সুর চালু করতে ট্যাপ করো",
    moments: "আমাদের ছোট্ট মুহূর্তগুলো", forYou: "তোমার জন্য কিছু আছে।", arrived: "একটা উপহার এসেছে",
    waiting: "তোমার উত্তরের অপেক্ষায়", sentYou: "তোমার জন্য পাঠিয়েছে", photoVoice: "ছবি আর গলার আওয়াজ পাঠিয়েছে",
    pickCondition: "একটা শর্ত বেছে নাও", pickReply: "একটা উত্তর বেছে নাও", writeOwn: "নিজে লিখি",
    replyPh: "কিছু বলতে চাও?", next: "পরের দৃশ্য", prev: "আগের দৃশ্য", pullNote: "নোট তোলো",
    openEnvelope: "খামটা খুলো", takeSalami: "সালামি নিলাম", bloom: "ফুল ফোটাও", openBox: "বক্সটা খুলো",
    layer: "স্তর", burstBtn: "আবার উদ্‌যাপন করো", spotlight: "স্পটলাইট জ্বালাও", years: "বছর পূর্ণ হলো",
    reportReason: "রিপোর্টের কারণ", notified: (n: string) => `উত্তর পাঠালেই ${n}কে জানানো হবে`,
    conditions: ["ফুচকা খাওয়াতে হবে", "সিনেমা দেখাতে হবে", "রাগ করা যাবে না"],
    quick: ["অনেক ভালো লেগেছে", "হাসি পেয়েছে", "ধন্যবাদ"] },
  en: { tap: "Tap to open", from: "From", reply: "Send a reply", send: "Send", thanks: "Sent",
    back: "Send one back, free", report: "Report", yes: "Yes", no: "No", forgive: "I forgive you",
    condition: "My condition", claim: "Claim award", redeem: "Tear coupon", redeemed: "Torn", accept: "I accept",
    accepted: "Contract accepted", scratch: "Scratch here", revealAll: "Reveal all", fortune: "Hear fortune",
    download: "Download image", listen: "Listen", stopListen: "Stop", voiceFrom: "Voice note",
    musicOn: "Soft music playing · tap to stop", musicOff: "Tap to play the music",
    moments: "Our little moments", forYou: "something is here for you.", arrived: "A gift has arrived",
    waiting: "Waiting for your reply", sentYou: "Sent this for you", photoVoice: "Sent a photo and a voice note",
    pickCondition: "Pick a condition", pickReply: "Pick a reply", writeOwn: "Write my own",
    replyPh: "Want to say something?", next: "Next scene", prev: "Previous scene", pullNote: "Pull a note",
    openEnvelope: "Open the envelope", takeSalami: "Take the salami", bloom: "Make it bloom", openBox: "Open the box",
    layer: "Layer", burstBtn: "Celebrate again", spotlight: "Turn on the spotlight", years: "years young",
    reportReason: "Report reason", notified: (n: string) => `${n} will be notified when you reply`,
    conditions: ["Treat me to fuchka", "Take me to a movie", "No more anger"],
    quick: ["Loved it", "Made me laugh", "Thank you"] },
};
const FORTUNES = {
  bn: ["আজ তোমার জন্য ভালো খবর আসছে", "পুরনো বন্ধু হঠাৎ খোঁজ নেবে", "ছোট্ট একটা ঝুঁকি বড় হাসি আনবে", "আজ রিকশা ভাড়া কম লাগবে, মন ভালো থাকবে"],
  en: ["Good news is coming for you today", "An old friend will suddenly check in", "A small risk brings a big smile", "Today feels lighter than yesterday"],
};
const REACTIONS = ["heart", "laugh", "tear", "party"] as const;

export default function Recipient({ gift, preview = false }: { gift: Gift; preview?: boolean }) {
  const locale: Locale = gift.locale;
  const t = L[locale];
  const tpl = templateBySlug(gift.templateSlug);
  const reduced = useReducedMotion();
  const ttsOk = useTtsAvailable(locale);
  const [scene, setScene] = useState(0); // 0 teaser, 1 personal, 2 play, 3 reply
  const [fire, setFire] = useState(0);
  const [reply, setReply] = useState("");
  const [chip, setChip] = useState("");
  const [sent, setSent] = useState("");
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [step, setStep] = useState(0);
  const [sound, setSound] = useState(false);
  const [count, setCount] = useState(5);
  const [openedLetter, setOpenedLetter] = useState(false);
  const [redeemed, setRedeemed] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [burstHearts, setBurstHearts] = useState<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(false);
  const replyRef = useRef<HTMLTextAreaElement>(null);

  const voiceMode = (gift.config.voiceMode as VoiceMode | undefined) || (gift.voiceDataUrl ? "both" : "tts");
  const showRecord = !!gift.voiceDataUrl && (voiceMode === "record" || voiceMode === "both");
  const showTts = (voiceMode === "tts" || voiceMode === "both") && ttsOk;
  useMusic(gift.music, sound && scene > 0, voicePlaying || speaking);

  const lines = (v?: string) => (v ?? "").split("\n").map(s => s.trim()).filter(Boolean);
  const coupons = lines(gift.config.coupons).length ? lines(gift.config.coupons) : ["এক প্লেট ফুচকা", "রিকশা ট্যুর", "আগে সরি বলব"];
  const reasons = lines(gift.config.reasons).length ? lines(gift.config.reasons) : ["তোমার হাসি", "তোমার যত্ন", "তুমি আছো বলেই"];
  const clauses = lines(gift.config.clauses).length ? lines(gift.config.clauses) : ["সিন করে রিপ্লাই দিতে হবে", "রাগ হলে আগে খেতে হবে"];
  const memories = lines(gift.config.memories).length ? lines(gift.config.memories) : ["প্রথম দেখা", "বৃষ্টির দিন", "হাসির রাত"];
  const isMan = gift.templateSlug === "man-bhangano";
  const chips = isMan ? t.conditions : t.quick;
  const senderSub = scene === 3 ? t.waiting : scene === 1 && (gift.photoDataUrl || showRecord) ? t.photoVoice : t.sentYou;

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
    stopSpeech(); setSpeaking(false);
    if (scene === 0 && n > 0 && !openedRef.current) {
      openedRef.current = true;
      if (gift.music !== "none") setSound(true);
      void event("opened", {}, true);
    }
    vibrate(12);
    setScene(n);
  }
  // cancel TTS on unmount
  useEffect(() => () => stopSpeech(), []);
  // birthday countdown runs on the play scene
  useEffect(() => {
    if (gift.templateSlug !== "birthday-countdown" || scene !== 2) return;
    setCount(5);
    let c = 5;
    const id = setInterval(() => {
      c -= 1; setCount(c);
      if (c <= 0) { clearInterval(id); celebrate(true); }
    }, 800);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, gift.templateSlug]);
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
    if ((e.target as HTMLElement).closest("button,a,input,textarea,select,canvas,label,[data-no-nav]")) return;
    const r = stageRef.current?.getBoundingClientRect(); if (!r) return;
    go((e.clientX - r.left) / r.width < 0.32 ? scene - 1 : scene + 1);
  }
  function runaway() {
    setNoPos({ x: (Math.random() - .5) * 190, y: (Math.random() - .5) * 120 });
    vibrate(8);
    void event("no_attempt", {}, true);
  }
  function toggleTts() {
    if (speaking) { stopSpeech(); setSpeaking(false); return; }
    setSpeaking(true);
    const ok = speak(gift.message, locale, () => setSpeaking(false));
    if (!ok) setSpeaking(false);
  }
  function react(r: string) {
    void event("reacted", { reaction: r }, true);
    setBurstHearts(h => [...h.slice(-14), Date.now() + Math.random()]);
    celebrate();
  }
  async function sendReply() {
    const text = reply.trim() || chip;
    if (!text) return;
    vibrate([20, 40, 20]);
    if (isMan) await event("condition", { condition: text });
    else await event("replied", { text });
    celebrate(true);
  }
  const playHeading = useMemo(() => tpl?.[locale].name ?? "", [tpl, locale]);

  return (
    <div ref={stageRef} className={`story-stage theme-${gift.theme}${preview ? " story-preview" : ""}`}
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
          <i key={i} className={i < scene ? "done" : i === scene ? "now" : ""}><b key={scene} /></i>
        ))}
      </div>
      <div className="story-sender">
        <span className="story-avatar" aria-hidden>{gift.senderName.trim().charAt(0) || "?"}</span>
        <span><span className="story-sender-name">{gift.senderName}</span><span className="story-sender-sub">{senderSub}</span></span>
      </div>
      <div className="story-logo" aria-hidden>{locale === "bn" ? <>ছোট্ট <b>হাসি</b></> : <>Chotto <b>Hashi</b></>}</div>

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
                  <img src={gift.photoDataUrl} alt={i === 0 ? gift.recipientName : ""} loading="lazy" style={{ objectPosition: p.pos }} />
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
            <button type="button" className={`story-listen${speaking ? " on" : ""}`} onClick={toggleTts} aria-pressed={speaking}>
              <Icon name={speaking ? "stop" : "volume"} size={20} /> {speaking ? t.stopListen : t.listen}
              <span className="story-listen-lang">{locale === "bn" ? "বার্তাটা পড়ে শোনাবে" : "Reads the message aloud"}</span>
            </button>
          )}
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
                <textarea ref={replyRef} rows={2} value={reply} aria-label={isMan ? t.condition : t.reply}
                  placeholder={isMan ? (gift.config.condition || t.replyPh) : `${gift.senderName} — ${t.replyPh}`}
                  onChange={e => { setReply(e.target.value); setChip(""); }} />
                <button type="button" className="story-send" disabled={!reply.trim() && !chip} onClick={() => void sendReply()}>
                  {t.send} <Icon name="send" size={17} />
                </button>
              </div>
            )}
            <p className="story-note"><Icon name="bell" size={15} /> {t.notified(gift.senderName)}</p>
            {sent && <p role="status" className="story-sent"><Icon name="check" size={17} /> {sent}</p>}
            <div className="story-final-row" data-no-nav>
              <a className="btn sun" href={locale === "en" ? "/en" : "/"}>{t.back} <Icon name="gift" size={18} /></a>
              {!preview && (
                <button type="button" className="story-report" onClick={async () => {
                  const reason = window.prompt(t.reportReason);
                  if (reason) await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: gift.publicSlug, reason }) });
                  if (reason) setSent(t.thanks);
                }}><Icon name="flag" size={14} /> {t.report}</button>
              )}
            </div>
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

  function renderPlay() {
    const slug = gift.templateSlug;
    const msg = <p className="story-play-msg">{gift.message}</p>;
    if (slug === "man-bhangano") return (<>
      {msg}
      <div className="story-choice" data-no-nav>
        <button type="button" className="btn" onClick={() => { celebrate(true); go(3); }}>{t.forgive}</button>
        <button type="button" className="btn ghost no-btn" style={{ transform: `translate(${noPos.x}px,${noPos.y}px)` }}
          onPointerEnter={runaway} onClick={runaway}>{t.no}</button>
      </div>
    </>);
    if (slug === "will-you-be-mine") return (<>
      {msg}
      <div className="story-choice" data-no-nav>
        <button type="button" className="btn" onClick={() => { celebrate(true); setDone(true); void event("choice", { choice: "yes" }); }}>{t.yes}</button>
        <button type="button" className="btn ghost no-btn" style={{ transform: `translate(${noPos.x}px,${noPos.y}px)` }}
          onPointerEnter={runaway} onClick={runaway}>{t.no}</button>
      </div>
      {done && <p className="story-sent"><Icon name="heart" size={18} /> {locale === "bn" ? "হ্যাঁ বলা হয়ে গেছে" : "She said yes"}</p>}
    </>);
    if (slug === "birthday-countdown") return (<>
      {count > 0
        ? <p className="story-count" aria-live="polite">{count}</p>
        : <>{gift.config.age && <p className="story-big-num">{gift.config.age} <span>{t.years}</span></p>}{msg}</>}
    </>);
    if (slug === "best-person-award") return (<>
      <div className={`story-spot${done ? " on" : ""}`} aria-hidden><Icon name="trophy" size={54} /></div>
      {gift.config.awardTitle && <p className="story-award">{gift.config.awardTitle}</p>}
      <p className="story-award-name">{gift.recipientName}</p>
      {msg}
      {!done
        ? <button type="button" className="btn" onClick={() => { setDone(true); celebrate(true); }}>{t.spotlight}</button>
        : <button type="button" className="btn sun" onClick={() => void event("claimed")}>{t.claim}</button>}
    </>);
    if (slug === "open-when-letter") return (<>
      <div className={`story-envelope${openedLetter ? " open" : ""}`} data-no-nav>
        <div className="story-letter-paper">{openedLetter && <><p>{gift.message}</p><p className="story-letter-sign">— {gift.senderName}</p></>}</div>
        <div className="story-envelope-body" aria-hidden />
        <div className="story-envelope-flap" aria-hidden />
        {!openedLetter && <span className="story-wax" aria-hidden><Icon name="heart" size={20} /></span>}
      </div>
      {!openedLetter && <button type="button" className="btn" style={{ marginTop: 16 }} onClick={() => { setOpenedLetter(true); vibrate(14); }}>{t.openEnvelope}</button>}
    </>);
    if (slug === "promise-coupons") return (<>
      {msg}
      <div className="story-coupons" data-no-nav>
        {coupons.map((c, i) => (
          <button key={i} type="button" disabled={redeemed.has(i)} className={`story-coupon${redeemed.has(i) ? " torn" : ""}`}
            onClick={() => { setRedeemed(s => new Set(s).add(i)); celebrate(); void event("coupon_redeemed", { coupon: c }); }}>
            <Icon name="ticket" size={22} /><span>{c}</span><small>{redeemed.has(i) ? t.redeemed : t.redeem}</small>
          </button>
        ))}
      </div>
    </>);
    if (slug === "scratch-surprise") return (<>{msg}<Scratch label={t.scratch} revealLabel={t.revealAll} text={gift.message} /></>);
    if (slug === "funny-certificate") return (<>
      <div className="story-cert" data-no-nav>
        <span className="story-seal">{locale === "bn" ? "সনদ" : "CERT"}</span>
        <p className="story-award">{gift.config.awardTitle || playHeading}</p>
        <p className="story-award-name">{gift.recipientName}</p>
        {msg}
        <p className="story-cert-from">{t.from} {gift.senderName} · {locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi"}</p>
      </div>
      <button type="button" className="btn ghost" style={{ marginTop: 14 }} onClick={() => downloadCert(gift)}>
        <Icon name="download" size={18} /> {t.download}
      </button>
    </>);
    if (slug === "jar-of-reasons") return (<>
      <div className="story-jar" aria-hidden><Icon name="jar" size={64} /></div>
      {reasons.slice(0, step).map((r, i) => <p key={i} className="story-note-card">{r}</p>)}
      {step < reasons.length
        ? <button type="button" className="btn sun" style={{ marginTop: 14 }} onClick={() => { setStep(s => s + 1); vibrate(10); }}>{t.pullNote} ({step}/{reasons.length})</button>
        : msg}
    </>);
    if (slug === "love-contract") return (<>
      <div className="story-clauses" data-no-nav>
        {clauses.map((c, i) => <p key={i}><b>{i + 1}.</b> {c}</p>)}
      </div>
      {msg}
      {!done
        ? <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => { setDone(true); celebrate(true); void event("contract_accepted"); }}>
            <Icon name="check" size={18} /> {t.accept}</button>
        : <p className="story-stamp">{t.accepted}</p>}
    </>);
    if (slug === "eid-salami") return (<>
      <div className={`story-envelope salami${openedLetter ? " open" : ""}`} data-no-nav>
        <div className="story-letter-paper">
          {openedLetter && <p className="story-big-num">৳{gift.config.amount || "500"}</p>}
        </div>
        <div className="story-envelope-body" aria-hidden />
        <div className="story-envelope-flap" aria-hidden />
        {!openedLetter && <span className="story-wax" aria-hidden><Icon name="moon" size={20} /></span>}
      </div>
      {msg}
      {!openedLetter
        ? <button type="button" className="btn" style={{ marginTop: 14 }} onClick={() => { setOpenedLetter(true); celebrate(true); }}>{t.openEnvelope}</button>
        : !done && <button type="button" className="btn sun" style={{ marginTop: 14 }} onClick={() => { setDone(true); void event("claimed"); }}>{t.takeSalami}</button>}
      {done && <p className="story-sent"><Icon name="check" size={17} /> {t.thanks}</p>}
    </>);
    if (slug === "falgun-card") return (<>
      <div className={`story-bloom${done ? " on" : ""}`} aria-hidden>
        {[0, 1, 2, 3, 4].map(i => <span key={i} style={{ transitionDelay: `${i * 110}ms` }}><Icon name="flower" size={44 + (i % 3) * 14} /></span>)}
      </div>
      {msg}
      {!done && <button type="button" className="btn sun" style={{ marginTop: 12 }} onClick={() => { setDone(true); celebrate(); }}>{t.bloom}</button>}
    </>);
    if (slug === "our-year-recap") return (<>
      <div className="story-recap" data-no-nav>
        {memories.map((m, i) => (
          <p key={i} className={i < step ? "in" : ""}><span>{i + 1}</span>{m}</p>
        ))}
      </div>
      {step < memories.length
        ? <button type="button" className="btn" style={{ marginTop: 12 }} onClick={() => { setStep(s => s + 1); vibrate(10); }}>{t.next} ({step}/{memories.length})</button>
        : <>{msg}<button type="button" className="btn sun" style={{ marginTop: 10 }} onClick={() => void event("claimed")}>{t.claim}</button></>}
    </>);
    if (slug === "fortune-teller") return (<>
      <div className={`story-crystal${step ? " shake" : ""}`} key={step} aria-hidden><Icon name="crystal" size={72} /></div>
      <p className="story-play-msg" aria-live="polite">{step === 0 ? gift.message : FORTUNES[locale][(step - 1) % FORTUNES[locale].length]}</p>
      <button type="button" className="btn sun" style={{ marginTop: 12 }}
        onClick={() => { setStep(s => s + 1); celebrate(); }}>
        <Icon name="sparkle" size={18} /> {t.fortune}{step > 0 ? ` (${step})` : ""}
      </button>
    </>);
    if (slug === "gift-box") return (<>
      <div className="story-giftbox" aria-hidden style={{ transform: `scale(${1 + step * 0.07}) rotate(${step * -2}deg)` }}>
        <Icon name="box" size={step >= 3 ? 64 : 96} />
      </div>
      {step < 3
        ? <><p className="story-play-msg">{t.layer} {step + 1} / 3</p>
            <button type="button" className="btn" style={{ marginTop: 10 }}
              onClick={() => { const n = step + 1; setStep(n); vibrate(12); if (n >= 3) celebrate(true); }}>{t.openBox}</button></>
        : msg}
    </>);
    // good-news-card (burst) + fallback
    return (<>
      {gift.config.headline && <p className="story-headline">{gift.config.headline}</p>}
      {msg}
      <button type="button" className="btn sun" style={{ marginTop: 12 }} onClick={() => celebrate(true)}>
        <Icon name="burst" size={19} /> {t.burstBtn}
      </button>
    </>);
  }
}

function Scratch({ label, revealLabel, text }: { label: string; revealLabel: string; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#c9bfa8"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "rgb(23 19 14 / .14)";
    for (let x = 8; x < cv.width; x += 18) for (let y = 8; y < cv.height; y += 18) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#17130e"; ctx.font = "800 22px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, cv.width / 2, cv.height / 2 + 7);
    let down = false;
    const scratch = (e: PointerEvent) => {
      if (!down) return;
      const r = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); ctx.arc((e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height), 30, 0, 7); ctx.fill();
    };
    const on = (e: PointerEvent) => { down = true; scratch(e); };
    const off = () => { down = false; };
    cv.addEventListener("pointerdown", on); cv.addEventListener("pointermove", scratch);
    window.addEventListener("pointerup", off);
    return () => { cv.removeEventListener("pointerdown", on); cv.removeEventListener("pointermove", scratch); window.removeEventListener("pointerup", off); };
  }, [label]);
  return (
    <div data-no-nav>
      <div style={{ position: "relative", height: 160, marginTop: 14 }}>
        <div className="story-scratch-under">{text}</div>
        {!revealed && <canvas ref={ref} width={520} height={160} aria-label={label}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "2.5px solid var(--ink,#17130e)", touchAction: "none", cursor: "grab" }} />}
      </div>
      {!revealed && <button type="button" className="story-chip" style={{ marginTop: 12 }} onClick={() => setRevealed(true)}>{revealLabel}</button>}
    </div>
  );
}
function downloadCert(gift: Gift) {
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 850;
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.fillStyle = "#faf3e7"; ctx.fillRect(0, 0, 1200, 850);
  ctx.strokeStyle = "#17130e"; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1128, 778);
  ctx.strokeStyle = "#e23a1e"; ctx.lineWidth = 4; ctx.strokeRect(58, 58, 1084, 734);
  ctx.fillStyle = "#17130e"; ctx.textAlign = "center";
  ctx.font = "800 64px sans-serif"; ctx.fillText(gift.config.awardTitle || "Funny Certificate", 600, 210);
  ctx.font = "800 92px sans-serif"; ctx.fillText(gift.recipientName, 600, 380);
  ctx.font = "400 40px sans-serif";
  ctx.fillText(gift.message.slice(0, 60), 600, 500);
  ctx.fillText(`— ${gift.senderName} · Chotto Hashi`, 600, 700);
  const a = document.createElement("a");
  a.href = cv.toDataURL("image/png"); a.download = "chotto-hashi-certificate.png"; a.click();
}

const STORY_CSS = `
.story-stage{--story-red:#e23a1e;--story-blue:#1d3fae;--story-gold:#f2a007;--story-paper:#faf3e7;--px:0;--py:0;
  position:relative;width:min(480px,100%);margin:0 auto;height:min(800px,calc(100dvh - 130px));min-height:560px;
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
.story-progress i.now b{animation:story-fill 9s linear forwards}
@keyframes story-fill{from{width:4%}to{width:100%}}
.story-sender{position:absolute;z-index:8;top:32px;left:16px;display:flex;align-items:center;gap:9px;color:#fff;
  text-shadow:0 1px 6px rgb(0 0 0/.55);max-width:66%}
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
.story-huge{font-family:var(--font-display),serif;font-weight:900;font-size:clamp(44px,13vw,64px);line-height:1.05;
  margin:14px 0 8px;text-shadow:4px 4px 0 rgb(23 19 14/.85);overflow-wrap:break-word}
.story-red{color:var(--story-red)}
.story-teaser .story-red{color:#ff5a3c}
.story-teaser-sub{font-size:20px;font-weight:600;text-shadow:0 2px 8px rgb(0 0 0/.65);margin:0 0 20px}
.story-open-btn{font-size:1.08rem;padding:14px 26px}
.story-panel{position:absolute;z-index:6;left:16px;right:16px;bottom:30px;max-height:calc(100% - 132px);overflow-y:auto;
  background:var(--story-paper);border:2.5px solid var(--ink,#17130e);box-shadow:8px 8px 0 var(--ink,#17130e);
  padding:18px 16px 16px;animation:story-in .5s cubic-bezier(.22,1,.36,1) both;scrollbar-width:thin}
.story-panel-title{font-family:var(--font-display),serif;font-weight:900;font-size:27px;line-height:1.15;margin:0}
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
  box-shadow:4px 4px 0 var(--story-gold);cursor:pointer;font-family:var(--font-body),sans-serif}
.story-hand{margin:14px 0 2px;font-family:"Caveat","Segoe Script",cursive;font-size:24px;line-height:1.32;color:#33302a;
  transform:rotate(-.6deg);white-space:pre-wrap;overflow-wrap:break-word}
.story-hand footer{font-size:20px;text-align:right}
.story-play{text-align:center}
.story-play-msg{font-size:1.18rem;font-weight:600;white-space:pre-wrap;margin:8px 0;overflow-wrap:break-word}
.story-choice{display:flex;gap:14px;justify-content:center;align-items:center;margin-top:18px;min-height:96px;flex-wrap:wrap}
.story-count{font-family:var(--font-display),serif;font-size:6rem;font-weight:900;line-height:1;color:var(--story-red);
  text-shadow:4px 4px 0 var(--ink,#17130e);margin:14px 0;animation:pop .45s cubic-bezier(.34,1.56,.64,1)}
.story-big-num{font-family:var(--font-display),serif;font-size:3.2rem;font-weight:900;line-height:1.05;margin:8px 0;color:var(--story-blue)}
.story-big-num span{font-size:1.2rem;color:var(--ink,#17130e)}
.story-spot{display:grid;place-items:center;width:118px;height:118px;margin:6px auto 10px;border-radius:50%;
  border:2.5px dashed var(--ink,#17130e);color:var(--story-gold);opacity:.45;transition:all .5s}
.story-spot.on{opacity:1;background:radial-gradient(circle,#fff3cf,var(--story-gold));box-shadow:0 0 0 10px rgb(242 160 7/.3),6px 6px 0 var(--ink,#17130e)}
.story-award{font-family:var(--font-display),serif;font-weight:900;font-size:1.35rem;margin:6px 0 0}
.story-award-name{font-family:var(--font-display),serif;font-weight:900;font-size:2.1rem;line-height:1.1;margin:2px 0;color:var(--story-red)}
.story-envelope{position:relative;width:min(300px,88%);height:196px;margin:22px auto 4px;perspective:700px}
.story-letter-paper{position:absolute;left:6%;right:6%;top:8px;bottom:14px;background:#fff;border:2px solid var(--ink,#17130e);
  padding:16px 14px;display:grid;place-items:center;text-align:center;z-index:1;transition:transform .65s cubic-bezier(.22,1,.36,1);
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
.story-seal{width:84px;height:84px;border-radius:50%;background:var(--story-red);border:3px solid var(--ink,#17130e);
  display:grid;place-items:center;color:#fff;font-family:var(--font-display),serif;font-weight:900;margin:0 auto 8px;
  box-shadow:4px 4px 0 var(--ink,#17130e);transform:rotate(-7deg)}
.story-cert-from{color:var(--muted,#5c554b);font-weight:600;margin:8px 0 0}
.story-jar{color:var(--story-blue);display:grid;place-items:center;margin:4px 0}
.story-note-card{background:#fff;border:2px solid var(--ink,#17130e);box-shadow:4px 4px 0 var(--story-gold);
  padding:11px 14px;margin:10px auto 0;max-width:340px;font-weight:700;animation:pop .4s cubic-bezier(.34,1.56,.64,1)}
.story-clauses{text-align:left;display:grid;gap:8px;margin-top:6px}
.story-clauses p{background:#fff;border:2px solid var(--ink,#17130e);padding:10px 13px;margin:0;font-weight:600;box-shadow:3px 3px 0 var(--story-blue)}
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
.story-recap p span{flex:0 0 30px;width:30px;height:30px;border-radius:50%;background:var(--story-gold);
  border:2px solid var(--ink,#17130e);display:grid;place-items:center;font-family:var(--font-display),serif}
.story-crystal{color:#7c4dff;display:grid;place-items:center;margin:6px 0}
.story-crystal.shake{animation:story-shake .5s ease-in-out}
@keyframes story-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg) translateX(-5px)}75%{transform:rotate(7deg) translateX(5px)}}
.story-giftbox{color:var(--story-red);display:grid;place-items:center;margin:10px 0;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.story-headline{font-family:var(--font-display),serif;font-weight:900;font-size:2.3rem;line-height:1.1;margin:6px 0;color:var(--story-blue)}
.story-reply-head{position:absolute;z-index:6;left:20px;right:20px;top:104px;font-family:var(--font-display),serif;
  font-weight:900;font-size:clamp(34px,10vw,44px);line-height:1.12;color:#fff;text-shadow:3px 3px 0 rgb(23 19 14/.85);
  animation:story-in .5s cubic-bezier(.22,1,.36,1) both;overflow-wrap:break-word}
.story-chips{display:flex;flex-wrap:wrap;gap:9px;margin:14px 0 4px}
.story-chip{border:2.5px solid var(--ink,#17130e);background:#fff;padding:8px 14px;font-weight:700;font-size:15px;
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
  font-weight:800;padding:0 18px;font-size:16px;font-family:var(--font-display),serif;cursor:pointer;
  display:inline-flex;align-items:center;gap:7px}
.story-send:disabled{opacity:.5;cursor:not-allowed}
.story-note{margin:11px 0 0;font-size:13.5px;font-weight:600;color:#5c554b;display:flex;align-items:center;gap:7px}
.story-sent{display:flex;align-items:center;justify-content:center;gap:7px;font-weight:800;margin:12px 0 0;color:#0e7a52}
.story-final-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:16px}
.story-report{margin-left:auto;display:inline-flex;gap:6px;align-items:center;background:none;border:none;cursor:pointer;
  font-weight:700;color:#5c554b;font-family:var(--font-body),sans-serif;font-size:14px;padding:6px}
.story-nav{position:absolute;z-index:8;top:88px;width:42px;height:42px;border-radius:50%;border:2.5px solid var(--ink,#17130e);
  background:var(--story-paper);color:var(--ink,#17130e);display:grid;place-items:center;cursor:pointer;
  box-shadow:3px 3px 0 var(--ink,#17130e);padding:0;opacity:.92}
.story-nav.prev{left:10px}.story-nav.next{right:10px}
@media(max-width:560px){.story-stage{height:min(800px,calc(100dvh - 96px));min-height:540px;box-shadow:6px 6px 0 var(--ink,#17130e)}
  .story-panel{bottom:18px;left:12px;right:12px}}
.story-preview .story-reply-head{top:86px;font-size:31px}
@media(prefers-reduced-motion:reduce){
  .story-bg,.story-teaser,.story-panel,.story-reply-head{animation:none;transform:none;transition:none}
  .story-float-heart,.story-burst-heart{animation:none;opacity:0}
  .story-progress i.now b{animation:none;width:100%}
  .story-envelope-flap,.story-letter-paper,.story-bloom span,.story-recap p{transition:none}
}
`;
