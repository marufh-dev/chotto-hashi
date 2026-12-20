import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
      padding: 72, background: "#fff8ec", color: "#17130c", fontFamily: "sans-serif" }}>
      <div style={{ fontSize: 34, fontWeight: 700, background: "#ffb800", border: "4px solid #17130c",
        borderRadius: 16, padding: "8px 22px", alignSelf: "flex-start" }}>ALL FREE</div>
      <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.02, marginTop: 28 }}>Chotto Hashi</div>
      <div style={{ fontSize: 44, marginTop: 16 }}>A little gift, a big smile.</div>
    </div>, size);
}
