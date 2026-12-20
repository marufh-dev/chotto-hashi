import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ছোট্ট হাসি — সব উপহার একদম ফ্রি";

const PAPER = "#f7f1e3", INK = "#17130c", VERM = "#e23a1e", COBALT = "#1d3fae", MARI = "#f2a007";

async function loadFont(url: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch { return null; }
}

export default async function Image() {
  const [serif, sans] = await Promise.all([
    loadFont("https://cdn.jsdelivr.net/fontsource/fonts/noto-serif-bengali@latest/bengali-900-normal.woff"),
    loadFont("https://cdn.jsdelivr.net/fontsource/fonts/noto-sans-bengali@latest/bengali-700-normal.woff"),
  ]);
  const fonts = [
    ...(serif ? [{ name: "Noto Serif Bengali", data: serif, weight: 900 as const, style: "normal" as const }] : []),
    ...(sans ? [{ name: "Noto Sans Bengali", data: sans, weight: 700 as const, style: "normal" as const }] : []),
  ];
  const bn = Boolean(serif && sans);
  const bars = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2, 1, 4];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
        background: PAPER, color: INK, fontFamily: bn ? "Noto Sans Bengali" : "sans-serif",
        border: `10px solid ${INK}`, position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "34px 56px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 54, height: 54, background: VERM, color: "#fff", display: "flex",
              alignItems: "center", justifyContent: "center", fontSize: 34,
              fontFamily: bn ? "Noto Serif Bengali" : "sans-serif", fontWeight: 900,
              border: `3px solid ${INK}`, transform: "rotate(-4deg)" }}>{bn ? "ছ" : "C"}</div>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{bn ? "সব উপহার একদম ফ্রি" : "EVERY GIFT IS FREE"}</div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: COBALT }}>CHOTTO HASHI · DHAKA</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", padding: "36px 56px 0",
          fontFamily: bn ? "Noto Serif Bengali" : "sans-serif", fontWeight: 900, lineHeight: 1.08 }}>
          <div style={{ fontSize: bn ? 128 : 112 }}>{bn ? "ছোট্ট উপহার," : "A little gift,"}</div>
          <div style={{ fontSize: bn ? 128 : 112, display: "flex", gap: 26 }}>
            <span style={{ color: VERM }}>{bn ? "বড়" : "a big"}</span>
            <span style={{ color: COBALT }}>{bn ? "হাসি।" : "smile."}</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end",
          padding: "0 56px 40px", marginTop: "auto" }}>
          <div style={{ fontSize: 32, fontWeight: 700, maxWidth: 720, lineHeight: 1.35 }}>
            {bn ? "নামে অ্যানিমেটেড সারপ্রাইজ বানাও, লিংক পাঠাও, সাড়া পাও। অ্যাকাউন্ট নেই, পেমেন্ট নেই।"
                : "Make an animated surprise in their name, send the link, get the reply. No account, no payment."}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 18 }}>
            <div style={{ border: `5px solid ${VERM}`, color: VERM, fontSize: 40, fontWeight: 900,
              padding: "2px 26px", transform: "rotate(-10deg)", background: "rgba(255,253,246,.9)" }}>
              {bn ? "ফ্রি" : "FREE"}</div>
            <div style={{ display: "flex", alignItems: "stretch", gap: 3, height: 44 }}>
              {bars.map((w, i) => <div key={i} style={{ width: w * 3, background: i % 5 === 0 ? MARI : INK }} />)}
            </div>
          </div>
        </div>
        <div style={{ height: 16, background: MARI, borderTop: `4px solid ${INK}` }} />
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
