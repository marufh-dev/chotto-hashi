import type { Metadata, Viewport } from "next";
import { Baloo_Da_2, Hind_Siliguri } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Baloo_Da_2({ subsets: ["bengali", "latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });
const body = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার", template: "%s · ছোট্ট হাসি" },
  description: "প্রিয়জনের নামে অ্যানিমেটেড উপহার বানাও, লিংক পাঠাও, সাড়া পাও। সব ফ্রি, অ্যাকাউন্ট লাগবে না।",
  manifest: "/manifest.webmanifest",
  openGraph: { title: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার", description: "Preview first, create free.", type: "website", locale: "bn_BD" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/", languages: { bn: "/", en: "/en" } },
};
export const viewport: Viewport = { themeColor: "#fff8ec", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${display.variable} ${body.variable}`}>
      <body>
        <header className="site">
          <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", gap: 14, flexWrap: "wrap" }}>
            <Link className="logo" href="/"><span className="logo-mark" aria-hidden>ছ</span> ছোট্ট হাসি</Link>
            <nav aria-label="Main" style={{ display: "flex", gap: 16, fontWeight: 700, flexWrap: "wrap" }}>
              <Link href="/gifts">সব উপহার</Link>
              <Link href="/my-gifts">আমার উপহার</Link>
              <Link href="/faq">জিজ্ঞাসা</Link>
              <Link href="/en" hrefLang="en">EN</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site">
          <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(220px,100%),1fr))", gap: 26 }}>
            <div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "1.8rem", fontWeight: 800, margin: 0 }}>ছোট্ট হাসি</p>
              <p>ছোট্ট উপহার, মনে রাখার মতো হাসি। সব ফ্রি, বাংলাদেশে তৈরি।</p>
            </div>
            <nav aria-label="Footer" style={{ display: "grid", gap: 8 }}>
              <Link href="/gifts">সব উপহার</Link><Link href="/about">আমাদের কথা</Link>
              <Link href="/faq">জিজ্ঞাসা</Link><Link href="/contact">যোগাযোগ</Link>
            </nav>
            <nav aria-label="Legal" style={{ display: "grid", gap: 8 }}>
              <Link href="/privacy">গোপনীয়তা</Link><Link href="/terms">শর্তাবলি</Link>
              <Link href="/report">রিপোর্ট</Link><Link href="/en">English</Link>
            </nav>
          </div>
        </footer>
        <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}" }} />
      </body>
    </html>
  );
}
