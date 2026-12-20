"use client";
import { useEffect, useState } from "react";

/** Locked surprise: live countdown in the visitor's view, auto-opens
 *  (reloads) the moment the unlock time arrives — no manual refresh. */
export default function LockedGift({ recipientName, unlockAt }: { recipientName: string; unlockAt: string }) {
  const target = Date.parse(unlockAt);
  const [remain, setRemain] = useState(() => Math.max(0, target - Date.now()));
  useEffect(() => {
    const tick = () => {
      const r = target - Date.now();
      setRemain(Math.max(0, r));
      if (r <= 0) window.location.reload();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  const totalSec = Math.floor(remain / 1000);
  const d = Math.floor(totalSec / 86400), h = Math.floor(totalSec % 86400 / 3600),
    m = Math.floor(totalSec % 3600 / 60), sec = totalSec % 60;
  const bn = (n: number) => String(n).padStart(2, "0").replace(/\d/g, c => "০১২৩৪৫৬৭৮৯"[Number(c)]);
  const when = new Date(target).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", dateStyle: "full", timeStyle: "short" });
  const tiles: [string, string][] = [[bn(d), "দিন"], [bn(h), "ঘণ্টা"], [bn(m), "মিনিট"], [bn(sec), "সেকেন্ড"]];
  return (
    <div className="stage theme-sunrise">
      <div>
        <div style={{ fontSize: 76 }} aria-hidden>
          <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke="#1d3fae" strokeWidth="1.6">
            <rect x="4" y="11" width="16" height="10" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
            <circle cx="12" cy="16" r="1.6" fill="#1d3fae" />
          </svg>
        </div>
        <h1 className="big-name">{recipientName}</h1>
        <p>তোমার জন্য একটা সারপ্রাইজ অপেক্ষা করছে। খুলবে {when} (ঢাকার সময়)</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 18 }} role="timer" aria-label="খুলতে বাকি সময়">
          {tiles.map(([v, label]) => (
            <div key={label} style={{ background: "#17130e", color: "#faf3e7", padding: "10px 14px", minWidth: 64, boxShadow: "5px 5px 0 #e23a1e" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "1.7rem", lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: ".8rem" }}>{label}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 16 }}>সময় হলেই এই পেজ নিজে নিজেই খুলে যাবে।</p>
        <a className="btn ghost" href="/gifts">নিজে একটা ফ্রি বানাও</a>
      </div>
    </div>
  );
}
