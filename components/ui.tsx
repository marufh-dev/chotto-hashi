"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TemplateDef, Locale } from "@chotto/core";
import { artFor } from "../lib/art";

/* ---------- SVG icon set (zero emoji) ---------- */
const P: Record<string, React.ReactNode> = {
  heart: <path d="M12 21C5 15.2 1.4 11.4 1.4 6.9 1.4 3.6 3.9 1.4 6.8 1.4c2.3 0 4.2 1.3 5.2 3 1-1.7 2.9-3 5.2-3 2.9 0 5.4 2.2 5.4 5.5 0 4.5-3.6 8.3-10.6 14.1z" />,
  cake: <><path d="M4 21h16M5 21v-6.5A1.5 1.5 0 0 1 6.5 13h11A1.5 1.5 0 0 1 19 14.5V21M5 17c2 1.6 4-1.4 6 .2s4-1.4 6 .2 2 .4 2 .4M12 13V9.5" /><path d="M12 3.2c1.1 1.3 1.6 2.2 1.6 3.1a1.6 1.6 0 1 1-3.2 0c0-.9.5-1.8 1.6-3.1z" /></>,
  trophy: <><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3.4 3M17 5h3a3 3 0 0 1-3.4 3M12 14v3M8.5 20h7M12 17l-2.2 3h4.4z" /></>,
  envelope: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M3 7l9 6.5L21 7" /></>,
  ticket: <><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.2a2.3 2.3 0 0 0 0 3.6V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2.2a2.3 2.3 0 0 0 0-3.6z" /><path d="M14.5 6v2.4M14.5 11v2M14.5 15.6V18" strokeDasharray="1 2.4" /></>,
  sparkle: <path d="M12 2l2.1 6.4L21 10l-6.9 1.6L12 18l-2.1-6.4L3 10l6.9-1.6zM19 15.5l.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8z" />,
  seal: <><circle cx="12" cy="10" r="6.5" /><path d="M8.6 15.4L7 21.5l5-2.4 5 2.4-1.6-6.1M9.4 10l2 2 3.4-3.8" /></>,
  jar: <><path d="M7 3.5h10M8 3.5V6c-1.6.7-2.5 1.9-2.5 3.6V18a3 3 0 0 0 3 3h7a3 3 0 0 0 3-3V9.6C18.5 7.9 17.6 6.7 16 6V3.5" /><path d="M9.5 13.2c1-1.4 4-1.4 5 0M12 16.4c-.8-.7-2.6-1-3.4-.2M12 16.4c.8-.7 2.6-1 3.4-.2" /></>,
  contract: <><path d="M6 2.5h9L19.5 7v14.5h-13.5zM14.5 2.5V7.5h5M9 12h6M9 15.5h6" /><path d="M9 19c1.2-1.8 2.4 1 3.6-.8" /></>,
  ring: <><circle cx="12" cy="15.5" r="6" /><path d="M9 6.2L12 2.8l3 3.4-3 3.6zM9 6.2h6" /></>,
  moon: <path d="M20 14.8A8.6 8.6 0 1 1 9.2 4a7 7 0 0 0 10.8 10.8zM17.5 3.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z" />,
  flower: <><circle cx="12" cy="9" r="2.4" /><path d="M12 2.8a3 3 0 0 1 0 6.2 3 3 0 0 1 0-6.2zM18.2 6a3 3 0 0 1-5.4 3 3 3 0 0 1 5.4-3zM5.8 6a3 3 0 0 0 5.4 3 3 3 0 0 0-5.4-3zM16.6 13.4a3 3 0 0 1-6-1.6 3 3 0 0 1 6 1.6zM7.4 13.4a3 3 0 0 0 6-1.6 3 3 0 0 0-6 1.6zM12 14.5V21M12 17.5c-2 .2-3.4-.8-4-2.6 1.9-.2 3.3.7 4 2.6z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.5h3" /></>,
  crystal: <><circle cx="12" cy="10.5" r="7" /><path d="M8.5 21h7M10 17.2l-1 3.8M14 17.2l1 3.8M9.2 8.2a3.4 3.4 0 0 1 2.3-2.4M15.8 12.6l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" /></>,
  box: <><path d="M3.5 8.5h17V21h-17zM3.5 8.5L5 4h14l1.5 4.5M12 8.5V21M12 4c-2.6 0-4-1-4-2.2C8 .6 9.4.2 10.4.8c1.2.7 1.6 2 1.6 3.2zM12 4c2.6 0 4-1 4-2.2 0-1.2-1.4-1.6-2.4-1C12.4 1.5 12 2.8 12 4z" /></>,
  burst: <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.5 4.5l2.8 2.8M16.7 16.7l2.8 2.8M19.5 4.5l-2.8 2.8M7.3 16.7l-2.8 2.8M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" />,
  play: <path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6" y="4.5" width="4" height="15" fill="currentColor" stroke="none" /><rect x="14" y="4.5" width="4" height="15" fill="currentColor" stroke="none" /></>,
  mic: <><rect x="9" y="2.5" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></>,
  music: <><path d="M9 18.5V6l11-2v12.5" /><circle cx="6" cy="18.5" r="3" /><circle cx="17" cy="16.5" r="3" /></>,
  volume: <><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" /></>,
  mute: <><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9.5l5 5M20.5 9.5l-5 5" /></>,
  bell: <><path d="M12 3.5a6 6 0 0 1 6 6c0 4.6 1.8 5.8 1.8 5.8H4.2S6 14.1 6 9.5a6 6 0 0 1 6-6z" /><circle cx="12" cy="19" r="2" /></>,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  x: <path d="M5 5l14 14M19 5L5 19" />,
  send: <path d="M21 3L10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z" />,
  camera: <><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="14" r="3.6" /></>,
  laugh: <><circle cx="12" cy="12" r="9" /><path d="M7.5 14.5c1.2 2.4 7.8 2.4 9 0M8 9.5c.8-.9 2-.9 2.8 0M13.2 9.5c.8-.9 2-.9 2.8 0" /></>,
  tear: <><path d="M12 21C5 15.2 1.4 11.4 1.4 6.9 1.4 3.6 3.9 1.4 6.8 1.4c2.3 0 4.2 1.3 5.2 3 1-1.7 2.9-3 5.2-3 2.9 0 5.4 2.2 5.4 5.5 0 4.5-3.6 8.3-10.6 14.1z" /><path d="M18.5 13.5c.9 1.3 1.3 2.2 1.3 3a1.4 1.4 0 1 1-2.8 0c0-.8.5-1.7 1.5-3z" /></>,
  party: <><path d="M5 21L8.5 9.5 14.5 15.5zM8.5 9.5c-1-3 .5-5.5 3-7M12 11c-.2-3.2 1.8-5.2 4.5-6M15 13.5c1.4-2.6 3.8-3.6 6.5-3.4" /><circle cx="18" cy="5" r="1.4" /><circle cx="20.5" cy="15" r="1.2" /></>,
  download: <path d="M12 3v11M7 10l5 5 5-5M4 20h16" />,
  flag: <path d="M5 21V4c4-2 7 2 11 0v9c-4 2-7-2-11 0" />,
  gift: <><path d="M3.5 8.5h17V21h-17zM3.5 8.5L5 4h14l1.5 4.5M12 8.5V21" /></>,
  arrowR: <path d="M4 12h15M14 6l6 6-6 6" />,
  arrowL: <path d="M20 12H5M10 6l-6 6 6 6" />,
  stop: <rect x="6" y="6" width="12" height="12" fill="currentColor" stroke="none" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6.5 7l1 13.5h9L17.5 7M10 11v6M14 11v6" />,
};
export function Icon({ name, size = 22, className, style }: { name: string; size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={{ flex: "0 0 auto", ...style }} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      {P[name] ?? P.gift}
    </svg>
  );
}
/** Back-compat: motif name -> inline SVG node (was emoji). */
export const MOTIF: Record<string, React.ReactNode> = Object.fromEntries(
  ["heart", "cake", "trophy", "envelope", "ticket", "sparkle", "seal", "jar", "contract", "ring", "moon", "flower", "calendar", "crystal", "box", "burst"]
    .map(k => [k, <Icon key={k} name={k} size={72} />]),
);

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
export function vibrate(pattern: number | number[]) {
  try { navigator.vibrate?.(pattern); } catch { /* iOS no-op */ }
}

export function TemplateArt({ t, locale, demo }: { t: TemplateDef; locale: Locale; demo?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="art" style={{ background: `linear-gradient(150deg, hsl(${t.hue} 92% 84%), hsl(${(t.hue + 55) % 360} 92% 76%))` }}>
      <span aria-hidden style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "rgb(23 19 12 / .45)" }}>
        <Icon name={t.motif} size={72} />
      </span>
      <img src={artFor(t.slug)} alt={locale === "bn" ? `${t.bn.name} উপহারের ছবি — ${t.bn.tagline}` : `${t.en.name} gift illustration — ${t.en.tagline}`} loading="lazy"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        onError={e => { e.currentTarget.style.display = "none"; }} />
      {demo && (
        <button className="chip" style={{ position: "absolute", right: 12, bottom: 12, zIndex: 2 }}
          aria-label={`${playing ? "Pause" : "Play"} demo ${t[locale].name}`} aria-pressed={playing}
          onClick={(e) => { e.preventDefault(); setPlaying(p => !p); }}>
          <Icon name={playing ? "pause" : "play"} size={15} /> {locale === "bn" ? "ডেমো" : "Demo"}
        </button>
      )}
      {playing && (
        <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 20, textAlign: "center",
          background: "rgb(250 243 231 / .94)", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.15rem", zIndex: 1 }}>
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
    const colors = ["#e23a1e", "#f2a007", "#1d3fae", "#0e9f6e", "#ff7ab8", "#faf3e7"];
    const parts = Array.from({ length: 120 }, () => ({
      x: cv.width / 2 + (Math.random() - .5) * Math.min(260, cv.width * .6), y: cv.height * .42,
      vx: (Math.random() - .5) * 12, vy: -Math.random() * 11 - 4,
      s: Math.random() * 9 + 5, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += .3; p.vx *= .985; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .62); ctx.restore();
      }
      if (now - start < 2400) raf = requestAnimationFrame(tick); else ctx.clearRect(0, 0, cv.width, cv.height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fire]);
  return <canvas ref={ref} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 9 }} />;
}

/** Original generative music: piano + strings style synthesis.
    Real chord progressions, melody, arpeggio and bass — no beep tones,
    no copyrighted melodies. `ducked` lowers volume under voice/TTS. */
type TrackDef = { bpm: number; bars: { chord: number[]; bass: number; melody: [number, number][] }[]; arp: boolean; strings: boolean };
const mf = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
// Melody entries are [midiNote, beatOffsetInBar]; bars are 4 beats.
const TRACKS: Record<string, TrackDef> = {
  // Romantic piano: C - Am - F - G, flowing arpeggio + singing melody
  piano: { bpm: 72, arp: true, strings: false, bars: [
    { chord: [60, 64, 67], bass: 48, melody: [[76, 0], [74, 1.5], [72, 2.5]] },
    { chord: [57, 60, 64], bass: 45, melody: [[69, 0], [72, 1], [76, 2], [72, 3]] },
    { chord: [53, 57, 60], bass: 41, melody: [[77, 0], [76, 1.5], [72, 2.5]] },
    { chord: [55, 59, 62], bass: 43, melody: [[74, 0], [71, 1], [74, 2], [79, 3]] },
  ]},
  // Calm strings: D - Bm - G - A, slow bowed pads + gentle top line
  strings: { bpm: 60, arp: false, strings: true, bars: [
    { chord: [62, 66, 69], bass: 50, melody: [[74, 0], [73, 2]] },
    { chord: [59, 62, 66], bass: 47, melody: [[71, 0], [74, 2]] },
    { chord: [55, 59, 62], bass: 43, melody: [[71, 0], [69, 2]] },
    { chord: [57, 61, 64], bass: 45, melody: [[73, 0], [76, 2.5]] },
  ]},
  // Warm lofi: Fmaj7 - Em7 - Dm7 - Cmaj7, soft keys, lazy swing feel
  lofi: { bpm: 66, arp: true, strings: false, bars: [
    { chord: [53, 57, 60, 64], bass: 41, melody: [[69, 0.5], [65, 2]] },
    { chord: [52, 55, 59, 62], bass: 40, melody: [[67, 0.5], [64, 2.5]] },
    { chord: [50, 53, 57, 60], bass: 38, melody: [[65, 0.5], [62, 2]] },
    { chord: [48, 52, 55, 59], bass: 36, melody: [[64, 0.5], [67, 2.5]] },
  ]},
  // Festive: C - G - Am - F upbeat original birthday-party feel
  celebration: { bpm: 112, arp: true, strings: false, bars: [
    { chord: [60, 64, 67], bass: 48, melody: [[72, 0], [76, 0.5], [79, 1], [76, 2], [72, 3]] },
    { chord: [55, 59, 62], bass: 43, melody: [[74, 0], [71, 0.5], [74, 1], [79, 2]] },
    { chord: [57, 60, 64], bass: 45, melody: [[76, 0], [72, 0.5], [69, 1], [72, 2], [76, 3]] },
    { chord: [53, 57, 60], bass: 41, melody: [[77, 0], [76, 1], [72, 2], [74, 3]] },
  ]},
};
export function useMusic(music: string, enabled: boolean, ducked = false) {
  const gainRef = useRef<GainNode | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  useEffect(() => {
    const g = gainRef.current, ctx = ctxRef.current;
    if (g && ctx) g.gain.linearRampToValueAtTime(ducked ? 0.1 : 1, ctx.currentTime + 0.35);
  }, [ducked]);
  useEffect(() => {
    if (!enabled || music === "none") return;
    const track = TRACKS[music] ?? TRACKS.piano;
    let ctx: AudioContext | null = null; let timer: ReturnType<typeof setInterval> | undefined;
    try {
      ctx = new AudioContext(); ctxRef.current = ctx;
      void ctx.resume();
      const master = ctx.createGain(); master.gain.value = ducked ? 0.1 : 1;
      // Gentle echo for a hall-like tail
      const delay = ctx.createDelay(1); delay.delayTime.value = 60 / track.bpm * 0.75;
      const fb = ctx.createGain(); fb.gain.value = 0.22;
      const wet = ctx.createGain(); wet.gain.value = 0.16;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(ctx.destination);
      gainRef.current = master;
      const beat = 60 / track.bpm, barLen = beat * 4;
      const piano = (midi: number, at: number, vol: number, dur = 2.2) => {
        if (!ctx) return;
        for (const [mult, v] of [[1, 1], [2, 0.32], [3, 0.1]] as const) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = mult === 1 ? "triangle" : "sine"; o.frequency.value = mf(midi) * mult;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(vol * v, at + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
          o.connect(g).connect(master); o.start(at); o.stop(at + dur + 0.05);
        }
      };
      const stringsPad = (midi: number, at: number, dur: number, vol: number) => {
        if (!ctx) return;
        const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1500; f.connect(master);
        for (const det of [-5, 5]) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = "sawtooth"; o.frequency.value = mf(midi); o.detune.value = det;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.35);
          g.gain.setValueAtTime(vol, at + dur * 0.7);
          g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
          o.connect(g).connect(f); o.start(at); o.stop(at + dur + 0.05);
        }
      };
      const bass = (midi: number, at: number) => {
        if (!ctx) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = mf(midi);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.07, at + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, at + barLen * 0.95);
        o.connect(g).connect(master); o.start(at); o.stop(at + barLen);
      };
      let bar = 0; let nextAt = ctx.currentTime + 0.08;
      const schedule = () => {
        if (!ctx) return;
        while (nextAt < ctx.currentTime + barLen + 0.3) {
          const b = track.bars[bar % track.bars.length]; const at = nextAt;
          bass(b.bass, at);
          if (track.strings) {
            for (const n of b.chord) stringsPad(n, at, barLen + 0.4, 0.016);
            for (const [n, off] of b.melody) stringsPad(n, at + off * beat, beat * 2.2, 0.026);
          } else {
            if (track.arp) {
              const seq = [...b.chord, b.chord[1] + 12, b.chord[2] + 12, b.chord[1] + 12, b.chord[0] + 12];
              seq.forEach((n, i) => piano(n, at + i * beat * 0.5, 0.028, 1.8));
            } else for (const n of b.chord) piano(n, at, 0.03, barLen);
            for (const [n, off] of b.melody) piano(n, at + off * beat, 0.075, 2.6);
          }
          bar += 1; nextAt += barLen;
        }
      };
      schedule(); timer = setInterval(schedule, 300);
    } catch { /* sound is optional */ }
    return () => { if (timer) clearInterval(timer); gainRef.current = null; ctxRef.current = null; void ctx?.close(); };
    // ducked intentionally excluded: handled by ramp effect above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [music, enabled]);
}

/* ---------- Text-to-speech: server voice first (works on every phone,
   incl. Chrome mobile with no Bangla voice), browser voice as fallback ---------- */
export type VoiceMode = "record" | "tts" | "both" | "none";
export function pickVoice(locale: Locale): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const want = locale === "bn" ? "bn" : "en";
  return voices.find(v => v.lang.toLowerCase().replace("_", "-").startsWith(want + "-"))
    ?? voices.find(v => v.lang.toLowerCase().startsWith(want)) ?? null;
}
/** True once a matching *browser* voice exists. Voices load async on many
    browsers, so listen for voiceschanged and also poll getVoices() until
    non-empty for up to 2s. Only a fallback signal now — see useTtsAvailable. */
export function useBrowserTtsAvailable(locale: Locale) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) { setOk(false); return; }
    let settled = false;
    const check = () => {
      if (pickVoice(locale)) { settled = true; setOk(true); }
      else if (window.speechSynthesis.getVoices().length > 0) { settled = true; setOk(false); }
    };
    check();
    window.speechSynthesis.addEventListener("voiceschanged", check);
    const started = Date.now();
    const poll = setInterval(() => {
      check();
      if (settled || Date.now() - started > 2000) clearInterval(poll);
    }, 100);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", check); clearInterval(poll); };
  }, [locale]);
  return ok;
}
/** Server TTS (/api/tts) works everywhere, so TTS UI always shows after mount. */
export function useServerTtsAvailable() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  return mounted;
}
/** Back-compat name: now always true after mount (server voice + browser fallback). */
export function useTtsAvailable(_locale?: Locale) {
  return useServerTtsAvailable();
}

/* Singleton server-audio element so stopSpeech() can stop it from anywhere. */
let serverAudio: HTMLAudioElement | null = null;
let serverAudioUrl: string | null = null;
let serverGen = 0;
let serverOnDone: (() => void) | null = null;
let externalStopGen = 0; // bumped only by stopSpeech(), not natural end
function stopServerAudio(notify: boolean) {
  serverGen += 1;
  const done = serverOnDone; serverOnDone = null;
  if (serverAudio) { try { serverAudio.pause(); serverAudio.removeAttribute("src"); } catch { /* noop */ } serverAudio = null; }
  if (serverAudioUrl) { try { URL.revokeObjectURL(serverAudioUrl); } catch { /* noop */ } serverAudioUrl = null; }
  if (notify) done?.();
}
export function stopSpeech() {
  externalStopGen += 1;
  try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
  stopServerAudio(true);
}
export const stopAllSpeech = stopSpeech;

/** Speak text with the browser voice; returns false if no matching voice. */
export function speak(text: string, locale: Locale, onDone?: () => void): boolean {
  const voice = pickVoice(locale);
  if (!voice || !text.trim()) { onDone?.(); return false; }
  stopServerAudio(false);
  try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
  // Chunk long messages: some engines cut a single utterance after ~15s.
  const chunks = text.trim().slice(0, 1200).match(/[^।.!?\n]+[।.!?\n]*/g)?.map(c => c.trim()).filter(Boolean) ?? [text.trim()];
  let done = false;
  const finish = () => { if (!done) { done = true; onDone?.(); } };
  chunks.forEach((chunk, i) => {
    const u = new SpeechSynthesisUtterance(chunk);
    u.voice = voice;
    u.lang = locale === "bn" ? "bn-BD" : "en-US";
    u.rate = 0.95; u.pitch = 1;
    if (i === chunks.length - 1) { u.onend = finish; u.onerror = finish; }
    window.speechSynthesis.speak(u);
  });
  return true;
}

/**
 * Speak text via server TTS (POST /api/tts -> audio/mpeg), so Bangla works
 * even where the device has no Bangla voice. Falls back to the browser
 * voice if the server fails. Resolves true once playback has started
 * (server or fallback), false if neither could speak. Stoppable any time
 * via stopSpeech(); onDone fires when playback ends, errors, or is stopped.
 */
export async function speakServer(text: string, locale: Locale, onDone?: () => void): Promise<boolean> {
  const clean = text.trim().slice(0, 1200);
  if (!clean) { onDone?.(); return false; }
  stopSpeech();
  const gen = serverGen;
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, locale }),
    });
    if (gen !== serverGen) return false; // stopped while loading
    if (!res.ok) throw new Error(`tts_${res.status}`);
    const blob = await res.blob();
    if (gen !== serverGen) return false;
    if (!blob.size || (blob.type && !blob.type.startsWith("audio"))) throw new Error("tts_not_audio");
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    serverAudio = audio; serverAudioUrl = url; serverOnDone = onDone ?? null;
    const finish = () => { if (serverAudio === audio) stopServerAudio(true); };
    audio.onended = finish;
    audio.onerror = finish;
    try {
      await audio.play();
    } catch {
      if (gen !== serverGen) return false; // stopped, not a playback failure
      stopServerAudio(false);
      return speak(clean, locale, onDone);
    }
    if (gen !== serverGen) return false;
    return true;
  } catch {
    if (gen !== serverGen) return false; // stopped while loading
    return speak(clean, locale, onDone);
  }
}

/** Speak ordered segments (mixed Bangla/English), each in its own voice. */
export async function speakServerSegments(
  segments: { text: string; locale: Locale }[], onDone?: () => void,
): Promise<boolean> {
  const list = segments.filter(s => s.text.trim());
  if (!list.length) { onDone?.(); return false; }
  if (list.length === 1) return speakServer(list[0].text, list[0].locale, onDone);
  let index = 0;
  let settled = false;
  return new Promise<boolean>(resolve => {
    const settle = (v: boolean, done = false) => { if (!settled) { settled = true; if (done) onDone?.(); resolve(v); } };
    const next = () => {
      if (index >= list.length) { settle(true, true); return; }
      const seg = list[index++];
      let genAtStart = -1;
      const started = speakServer(seg.text, seg.locale, () => {
        if (externalStopGen !== genAtStart) { settle(false); return; } // user stopped
        next();
      });
      genAtStart = externalStopGen; // speakServer's own stopSpeech already ran
      void started.then(ok => {
        if (!ok && externalStopGen === genAtStart) settle(false, true);
      });
    };
    next();
  });
}

/* ---------- Recorded-voice waveform player ---------- */
const BARS = [10, 18, 26, 14, 30, 22, 12, 28, 34, 18, 24, 10, 20, 30, 16, 26, 12, 22, 14, 26, 18, 30, 12, 20, 28, 15, 23, 11, 19, 9];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function VoicePlayer({ src, locale, label, onPlayingChange }: {
  src: string; locale: Locale; label?: string; onPlayingChange?: (playing: boolean) => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const setPlay = useCallback((p: boolean) => { setPlaying(p); onPlayingChange?.(p); }, [onPlayingChange]);
  useEffect(() => () => { audioRef.current?.pause(); onPlayingChange?.(false); }, [onPlayingChange]);
  function toggle() {
    const a = audioRef.current; if (!a) return;
    if (a.paused) { stopSpeech(); void a.play().catch(() => setPlay(false)); }
    else a.pause();
  }
  function seek(e: React.MouseEvent<HTMLDivElement>) {
    const a = audioRef.current; if (!a || !duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration;
  }
  return (
    <div className={`voice-player${playing ? " playing" : ""}`} data-no-nav>
      <style>{`
        .voice-player{display:flex;align-items:center;gap:12px;background:#fff;border:2.5px solid var(--ink,#17130e);
          box-shadow:5px 5px 0 var(--story-blue,#1d3fae);padding:10px 12px;text-align:left}
        .voice-play{flex:0 0 46px;width:46px;height:46px;border-radius:50%;background:var(--story-red,#e23a1e);color:#fff;
          border:2.5px solid var(--ink,#17130e);display:grid;place-items:center;box-shadow:3px 3px 0 var(--ink,#17130e);cursor:pointer;padding:0}
        .voice-play:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink,#17130e)}
        .voice-wave{flex:1;display:flex;align-items:center;gap:2.5px;height:36px;cursor:pointer;min-width:0}
        .voice-wave i{flex:1;background:var(--story-blue,#1d3fae);min-height:4px;opacity:.35;border-radius:2px}
        .voice-wave i.on{opacity:1;background:var(--story-red,#e23a1e)}
        .voice-player.playing .voice-wave i.on{animation:voice-bounce .7s ease-in-out infinite alternate}
        @keyframes voice-bounce{from{transform:scaleY(.72)}to{transform:scaleY(1.12)}}
        .voice-dur{font-weight:700;font-size:13.5px;white-space:nowrap}
        .voice-label{font-size:12.5px;font-weight:700;color:var(--muted,#5c554b);display:block}
        @media(prefers-reduced-motion:reduce){.voice-player.playing .voice-wave i.on{animation:none}}
      `}</style>
      <button type="button" className="voice-play" onClick={toggle}
        aria-label={playing ? (locale === "bn" ? "থামাও" : "Pause voice note") : (locale === "bn" ? "ভয়েস শুনো" : "Play voice note")}>
        <Icon name={playing ? "pause" : "play"} size={19} />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        {label && <span className="voice-label">{label}</span>}
        <div className="voice-wave" role="slider" aria-label={locale === "bn" ? "ভয়েসের অবস্থান" : "Voice position"}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} onClick={seek}>
          {BARS.map((h, i) => (
            <i key={i} className={i / BARS.length <= progress ? "on" : ""}
              style={{ height: h, animationDelay: `${(i % 7) * 90}ms` }} />
          ))}
        </div>
      </div>
      <span className="voice-dur">{duration ? fmt(duration) : "0:00"}</span>
      <audio ref={audioRef} src={src} preload="metadata"
        onPlay={() => setPlay(true)} onPause={() => setPlay(false)} onEnded={() => { setPlay(false); setProgress(0); }}
        onLoadedMetadata={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onTimeUpdate={e => { const a = e.currentTarget; if (a.duration) setProgress(a.currentTime / a.duration); }} />
    </div>
  );
}

export function track(event: string) {
  try { void fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }), keepalive: true }); } catch {}
}
