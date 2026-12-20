"use client";
import { useEffect, useState } from "react";

/** Locked surprise: live countdown, auto-opens (reloads) the moment the
 *  unlock instant arrives. The instant is absolute (sender's device
 *  timezone was converted to UTC at creation); display converts it to
 *  the RECIPIENT's own timezone first, Dhaka second if different, and
 *  shows the sender's timezone when stored. */
export default function LockedGift({ recipientName, unlockAt, unlockTz }: { recipientName: string; unlockAt: string; unlockTz?: string }) {
  const target = Date.parse(unlockAt);
  const [remain, setRemain] = useState(() => Math.max(0, target - Date.now()));
  const [localTz, setLocalTz] = useState("");
  useEffect(() => {
    try { setLocalTz(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch { /* keep Dhaka only */ }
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
  const fmt = (tz?: string) => new Date(target).toLocaleString("bn-BD",
    { ...(tz ? { timeZone: tz } : {}), dateStyle: "full", timeStyle: "short" });
  const dhaka = fmt("Asia/Dhaka");
  const local = localTz ? fmt(localTz) : "";
  const sender = unlockTz ? fmt(unlockTz) : "";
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
        <p>তোমার জন্য একটা সারপ্রাইজ অপেক্ষা করছে।</p>
        {unlockTz && sender ? (
          <>
            <p>খুলবে <strong>{sender}</strong> ({unlockTz} অনুযায়ী)</p>
            {local && localTz !== unlockTz && (
              <p style={{ opacity: .75 }}>তোমার সময়ে: {local} ({localTz})</p>)}
            {unlockTz !== "Asia/Dhaka" && localTz !== "Asia/Dhaka" && (
              <p style={{ opacity: .75 }}>ঢাকার সময়: {dhaka}</p>)}
          </>
        ) : local && localTz !== "Asia/Dhaka" ? (
          <>
            <p>খুলবে <strong>{local}</strong> — তোমার সময় ({localTz}) অনুযায়ী</p>
            <p style={{ opacity: .75 }}>ঢাকার সময়: {dhaka}</p>
          </>
        ) : (
          <p>খুলবে <strong>{dhaka}</strong> (ঢাকার সময়)</p>
        )}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 18, flexWrap: "wrap" }} role="timer" aria-label="খুলতে বাকি সময়">
          {tiles.map(([v, label]) => (
            <div key={label} style={{ background: "#17130e", color: "#faf3e7", padding: "10px 8px", minWidth: 58, flex: "1 1 58px", maxWidth: 84, boxShadow: "5px 5px 0 #e23a1e" }}>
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
