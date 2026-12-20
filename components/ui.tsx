"use client";
import { useEffect, useRef, useState } from "react";
import type { TemplateDef, Locale } from "@chotto/core";

export const MOTIF: Record<string, string> = {
  heart: "💌", cake: "🎂", trophy: "🏆", envelope: "✉️", ticket: "🎟️", sparkle: "✨",
  seal: "🏅", jar: "🫙", contract: "📜", ring: "💍", moon: "🌙", flower: "🌼",
  calendar: "🗓️", crystal: "🔮", box: "🎁", burst: "🎉",
};
export function TemplateArt({ t, locale, demo }: { t: TemplateDef; locale: Locale; demo?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="art" style={{ background: `linear-gradient(150deg, hsl(${t.hue} 92% 84%), hsl(${(t.hue + 55) % 360} 92% 76%))` }}>
      <div className="motif" aria-hidden>{MOTIF[t.motif] ?? "🎁"}</div>
      {demo && (
        <button className="chip" style={{ position: "absolute", right: 12, bottom: 12, zIndex: 2 }}
          aria-label={`Play demo ${t[locale].name}`}
          onClick={(e) => { e.preventDefault(); setPlaying(p => !p); }}>
          {playing ? "⏸" : "▶"} {locale === "bn" ? "ডেমো" : "Demo"}
        </button>
      )}
      {playing && (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 20, textAlign: "center",
          background: "rgb(255 248 236 / .92)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.15rem", zIndex: 1 }}>
          “{t[locale].demo}”
        </div>
      )}
    </div>
  );
}
export function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }), { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className="reveal" style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}
export function Confetti({ fire }: { fire: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!fire || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current, ctx = cv.getContext("2d"); if (!ctx) return;
    cv.width = cv.offsetWidth; cv.height = cv.offsetHeight;
    const colors = ["#ff4d2e", "#ffb800", "#0e9f6e", "#ff7ab8", "#38b6ff"];
    const parts = Array.from({ length: 130 }, () => ({
      x: cv.width / 2 + (Math.random() - .5) * 220, y: cv.height * .45,
      vx: (Math.random() - .5) * 13, vy: -Math.random() * 11 - 4,
      s: Math.random() * 9 + 5, r: Math.random() * Math.PI, c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += .32; p.r += .12;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .62); ctx.restore();
      }
      if (now - start < 2400) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, cv.width, cv.height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fire]);
  return <canvas ref={ref} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}
export function useMusic(music: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || music === "none") return;
    let ctx: AudioContext | null = null; let timer: ReturnType<typeof setInterval> | undefined;
    try {
      ctx = new AudioContext();
      const scales: Record<string, number[]> = {
        piano: [523.25, 587.33, 659.25, 783.99, 659.25], strings: [392, 493.88, 587.33, 493.88],
        lofi: [349.23, 440, 523.25, 440], celebration: [523.25, 659.25, 783.99, 1046.5],
      };
      const notes = scales[music] ?? scales.piano; let i = 0;
      const play = () => {
        if (!ctx) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = music === "strings" ? "triangle" : "sine";
        o.frequency.value = notes[i++ % notes.length];
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + .05);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
        o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 1.15);
      };
      play(); timer = setInterval(play, 1150);
    } catch { /* sound is optional */ }
    return () => { if (timer) clearInterval(timer); void ctx?.close(); };
  }, [music, enabled]);
}
export function track(event: string) {
  try { void fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }), keepalive: true }); } catch {}
}
