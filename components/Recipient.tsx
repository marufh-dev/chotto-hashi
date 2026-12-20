"use client";
import { useEffect, useRef, useState } from "react";
import type { Gift, Locale } from "@chotto/core";
import { templateBySlug } from "@chotto/core";
import { Confetti, MOTIF, useMusic } from "./ui";

const L = {
  bn: { tap: "খুলতে ট্যাপ করো", from: "পাঠিয়েছে", reply: "উত্তর পাঠাও", send: "পাঠাও", thanks: "পাঠানো হয়েছে",
    back: "তুমিও একটা ফ্রি পাঠাও", report: "রিপোর্ট", yes: "হ্যাঁ", no: "না", forgive: "মাফ করলাম",
    condition: "আমার শর্ত", claim: "অ্যাওয়ার্ড নিলাম", redeem: "কুপন ছিঁড়লাম", accept: "মেনে নিলাম",
    scratch: "ঘষে দেখো", fortune: "ভাগ্য শোনো", download: "ছবি ডাউনলোড", sound: "শব্দ" },
  en: { tap: "Tap to open", from: "From", reply: "Send a reply", send: "Send", thanks: "Sent",
    back: "Send one back, free", report: "Report", yes: "Yes", no: "No", forgive: "I forgive you",
    condition: "My condition", claim: "Claim award", redeem: "Tear coupon", accept: "I accept",
    scratch: "Scratch here", fortune: "Hear fortune", download: "Download image", sound: "Sound" },
};

export default function Recipient({ gift, preview = false }: { gift: Gift; preview?: boolean }) {
  const locale: Locale = gift.locale;
  const t = L[locale];
  const tpl = templateBySlug(gift.templateSlug);
  const [opened, setOpened] = useState(preview);
  const [fire, setFire] = useState(0);
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState("");
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [step, setStep] = useState(0);
  const [sound, setSound] = useState(false);
  const [count, setCount] = useState(5);
  useMusic(gift.music, sound && opened);

  async function event(type: string, payload: Record<string, string> = {}) {
    if (preview) { setSent(t.thanks); return; }
    await fetch(`/api/gifts/${gift.publicSlug}/events`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, payload }) });
    setSent(t.thanks);
  }
  function open() { setOpened(true); setFire(f => f + 1); if (!preview) void event("opened"); }
  useEffect(() => {
    if (gift.templateSlug !== "birthday-countdown" || !opened || count <= 0) return;
    const id = setTimeout(() => { setCount(c => c - 1); if (count === 1) setFire(f => f + 1); }, 800);
    return () => clearTimeout(id);
  }, [opened, count, gift.templateSlug]);

  const lines = (v?: string) => (v ?? "").split("\n").map(s => s.trim()).filter(Boolean);
  const coupons = lines(gift.config.coupons).length ? lines(gift.config.coupons) : ["এক প্লেট ফুচকা", "রিকশা ট্যুর", "আগে সরি বলব"];
  const reasons = lines(gift.config.reasons).length ? lines(gift.config.reasons) : ["তোমার হাসি", "তোমার যত্ন", "তুমি আছো বলেই"];
  const clauses = lines(gift.config.clauses).length ? lines(gift.config.clauses) : ["সিন করে রিপ্লাই দিতে হবে", "রাগ হলে আগে খেতে হবে"];
  const memories = lines(gift.config.memories).length ? lines(gift.config.memories) : ["প্রথম দেখা", "বৃষ্টির দিন", "হাসির রাত"];

  return (
    <div className={`stage theme-${gift.theme}`}>
      <Confetti fire={fire} />
      <div style={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 560 }}>
        {!opened ? (
          <>
            <div style={{ fontSize: 92, animation: "floaty 3.6s ease-in-out infinite" }} aria-hidden>{MOTIF[tpl?.motif ?? "box"]}</div>
            <p className="sticker">{locale === "bn" ? "তোমার জন্য সারপ্রাইজ" : "A surprise for you"}</p>
            <h2 className="big-name">{gift.recipientName}</h2>
            <p>{t.from} <strong>{gift.senderName}</strong></p>
            <button className="btn" onClick={open}>{t.tap}</button>
          </>
        ) : (
          <>
            <div style={{ fontSize: 64 }} aria-hidden>{MOTIF[tpl?.motif ?? "box"]}</div>
            <h2 className="big-name">{gift.recipientName}</h2>
            {gift.templateSlug === "birthday-countdown" && count > 0
              ? <p style={{ fontFamily: "var(--font-display)", fontSize: "4rem", fontWeight: 800 }}>{count}</p>
              : <p style={{ fontSize: "1.22rem", whiteSpace: "pre-wrap" }}>{gift.message}</p>}
            {gift.photoDataUrl && <img src={gift.photoDataUrl} alt={gift.recipientName} loading="lazy"
              style={{ width: "min(320px,86%)", borderRadius: 20, border: "3px solid var(--line)", boxShadow: "var(--shadow-sm)", margin: "10px auto", display: "block" }} />}
            {gift.voiceDataUrl && <audio controls src={gift.voiceDataUrl} style={{ width: "100%", marginTop: 10 }} />}
            {gift.config.awardTitle && <p className="sticker" style={{ marginTop: 12 }}>{gift.config.awardTitle}</p>}
            {gift.config.headline && <p className="sticker" style={{ marginTop: 12 }}>{gift.config.headline}</p>}
            {gift.config.amount && <p style={{ fontFamily: "var(--font-display)", fontSize: "2.6rem", fontWeight: 800 }}>৳{gift.config.amount}</p>}

            {gift.templateSlug === "man-bhangano" && step === 0 && (
              <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18, minHeight: 90 }}>
                <button className="btn" onClick={() => { setStep(1); setFire(f => f + 1); }}>{t.forgive}</button>
                <button className="btn ghost no-btn" style={{ transform: `translate(${noPos.x}px,${noPos.y}px)` }}
                  onPointerEnter={() => { setNoPos({ x: (Math.random() - .5) * 220, y: (Math.random() - .5) * 110 }); void event("no_attempt"); }}
                  onClick={() => { setNoPos({ x: (Math.random() - .5) * 220, y: (Math.random() - .5) * 110 }); void event("no_attempt"); }}>{t.no}</button>
              </div>
            )}
            {gift.templateSlug === "man-bhangano" && step === 1 && (
              <div style={{ marginTop: 16 }}>
                <label htmlFor="cond">{t.condition}</label>
                <input id="cond" value={reply} onChange={e => setReply(e.target.value)} placeholder={gift.config.condition || "দুই প্লেট ফুচকা, দুটোই আমার"} />
                <button className="btn" style={{ marginTop: 12 }} onClick={() => void event("condition", { condition: reply || gift.config.condition || "" })}>{t.send}</button>
              </div>
            )}
            {gift.templateSlug === "will-you-be-mine" && (
              <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18, minHeight: 90 }}>
                <button className="btn" onClick={() => { setFire(f => f + 1); void event("choice", { choice: "yes" }); }}>{t.yes}</button>
                <button className="btn ghost no-btn" style={{ transform: `translate(${noPos.x}px,${noPos.y}px)` }}
                  onPointerEnter={() => setNoPos({ x: (Math.random() - .5) * 220, y: (Math.random() - .5) * 110 })}>{t.no}</button>
              </div>
            )}
            {gift.templateSlug === "promise-coupons" && (
              <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
                {coupons.map((c, i) => (
                  <button key={i} className="card" style={{ padding: 14, cursor: "pointer", fontFamily: "var(--font-display)", fontWeight: 700 }}
                    onClick={() => void event("coupon_redeemed", { coupon: c })}>🎟️ {c} · {t.redeem}</button>
                ))}
              </div>
            )}
            {gift.templateSlug === "jar-of-reasons" && (
              <div style={{ marginTop: 16 }}>
                <button className="btn sun" onClick={() => setStep(s => Math.min(s + 1, reasons.length))}>🫙 {locale === "bn" ? "নোট তোলো" : "Pull a note"}</button>
                {reasons.slice(0, step).map((r, i) => <p key={i} className="card" style={{ padding: 12, marginTop: 10, animation: "pop .4s" }}>{r}</p>)}
              </div>
            )}
            {gift.templateSlug === "love-contract" && (
              <div style={{ textAlign: "left", marginTop: 16 }}>
                {clauses.map((c, i) => <p key={i} className="card" style={{ padding: 12, marginTop: 8 }}>{i + 1}. {c}</p>)}
                <button className="btn" style={{ marginTop: 12 }} onClick={() => void event("contract_accepted")}>👍 {t.accept}</button>
              </div>
            )}
            {gift.templateSlug === "our-year-recap" && (
              <div style={{ marginTop: 16 }}>
                {memories.map((m, i) => <p key={i} className="card" style={{ padding: 12, marginTop: 8 }}>{m}</p>)}
                <button className="btn" style={{ marginTop: 12 }} onClick={() => void event("claimed")}>{t.claim}</button>
              </div>
            )}
            {gift.templateSlug === "best-person-award" && (
              <div style={{ display: "grid", placeItems: "center", gap: 12, marginTop: 14 }}>
                <div className="seal">{locale === "bn" ? "সেরা" : "BEST"}</div>
                <button className="btn" onClick={() => void event("claimed")}>{t.claim}</button>
              </div>
            )}
            {gift.templateSlug === "scratch-surprise" && <Scratch label={t.scratch} text={gift.message} />}
            {gift.templateSlug === "fortune-teller" && (
              <button className="btn sun" style={{ marginTop: 14 }} onClick={() => { setStep(s => s + 1); setFire(f => f + 1); }}>🔮 {t.fortune} {step > 0 ? `(${step})` : ""}</button>
            )}
            {gift.templateSlug === "funny-certificate" && (
              <div style={{ display: "grid", placeItems: "center", gap: 12, marginTop: 14 }}>
                <div className="seal">{locale === "bn" ? "সনদ" : "CERT"}</div>
                <button className="btn ghost" onClick={() => downloadCert(gift)}>{t.download}</button>
              </div>
            )}

            {tpl?.reply && gift.templateSlug !== "man-bhangano" && (
              <div style={{ marginTop: 22 }}>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", fontSize: 26 }}>
                  {["❤️", "😂", "🥹", "🎉"].map(r => (
                    <button key={r} className="chip" aria-label={`React ${r}`} onClick={() => void event("reacted", { reaction: r })}>{r}</button>
                  ))}
                </div>
                <label htmlFor="reply">{t.reply}</label>
                <textarea id="reply" rows={2} value={reply} onChange={e => setReply(e.target.value)} />
                <button className="btn" style={{ marginTop: 10 }} disabled={!reply.trim()}
                  onClick={() => void event("replied", { text: reply })}>{t.send}</button>
              </div>
            )}
            {sent && <p role="status" style={{ fontWeight: 800, marginTop: 14 }}>✓ {sent}</p>}
            <p style={{ marginTop: 20 }}>{t.from} <strong>{gift.senderName}</strong></p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <a className="btn sun" href={locale === "en" ? "/en" : "/"}>{t.back}</a>
              {gift.music !== "none" && <button className="chip" aria-pressed={sound} onClick={() => setSound(s => !s)}>♪ {t.sound}</button>}
              {!preview && <button className="chip" onClick={async () => {
                const reason = window.prompt(locale === "bn" ? "রিপোর্টের কারণ" : "Report reason");
                if (reason) await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: gift.publicSlug, reason }) });
                setSent(t.thanks);
              }}>{t.report}</button>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Scratch({ label, text }: { label: string; text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    ctx.fillStyle = "#c9c2b4"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = "#17130c"; ctx.font = "bold 20px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, cv.width / 2, cv.height / 2);
    let down = false;
    const scratch = (e: PointerEvent) => {
      if (!down) return;
      const r = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); ctx.arc((e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height), 26, 0, 7); ctx.fill();
      setDone(true);
    };
    const on = (e: PointerEvent) => { down = true; scratch(e); };
    const off = () => { down = false; };
    cv.addEventListener("pointerdown", on); cv.addEventListener("pointermove", scratch);
    window.addEventListener("pointerup", off);
    return () => { cv.removeEventListener("pointerdown", on); cv.removeEventListener("pointermove", scratch); window.removeEventListener("pointerup", off); };
  }, [label]);
  return (
    <div style={{ position: "relative", height: 150, marginTop: 16 }}>
      <div className="card" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 16, fontWeight: 700 }}>{text}</div>
      <canvas ref={ref} width={520} height={150} aria-label={label}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", borderRadius: 22, touchAction: "none", opacity: done ? .92 : 1 }} />
    </div>
  );
}
function downloadCert(gift: Gift) {
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 850;
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.fillStyle = "#fff8ec"; ctx.fillRect(0, 0, 1200, 850);
  ctx.strokeStyle = "#17130c"; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1128, 778);
  ctx.fillStyle = "#17130c"; ctx.textAlign = "center";
  ctx.font = "800 64px sans-serif"; ctx.fillText(gift.config.awardTitle || "Funny Certificate", 600, 210);
  ctx.font = "800 92px sans-serif"; ctx.fillText(gift.recipientName, 600, 380);
  ctx.font = "400 40px sans-serif";
  ctx.fillText(gift.message.slice(0, 60), 600, 500);
  ctx.fillText(`— ${gift.senderName} · Chotto Hashi`, 600, 700);
  const a = document.createElement("a");
  a.href = cv.toDataURL("image/png"); a.download = "chotto-hashi-certificate.png"; a.click();
}
