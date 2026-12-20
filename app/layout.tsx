import type { Metadata, Viewport } from "next";
import { Caveat, Hind_Siliguri, Noto_Serif_Bengali } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Noto_Serif_Bengali({ subsets: ["bengali", "latin"], weight: ["600", "800", "900"], variable: "--font-display", display: "swap" });
const body = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-hand", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার", template: "%s · ছোট্ট হাসি" },
  description: "প্রিয়জনের নামে অ্যানিমেটেড উপহার বানাও, লিংক পাঠাও, সাড়া পাও। সব ফ্রি, অ্যাকাউন্ট লাগবে না।",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  openGraph: { title: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার", description: "Preview first, create free.", type: "website", locale: "bn_BD" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/", languages: { bn: "/", en: "/en" } },
};
export const viewport: Viewport = { themeColor: "#f7f1e3", colorScheme: "light", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <header className="site">
          <div className="wrap header-in">
            <Link className="logo" href="/" aria-label="ছোট্ট হাসি — হোম">
              <span className="logo-mark" aria-hidden>ছ</span>
              <span>ছোট্ট <b>হাসি</b></span>
            </Link>
            <nav className="main" aria-label="Main">
              <Link href="/gifts">সব উপহার</Link>
              <Link href="/my-gifts">আমার উপহার</Link>
              <Link href="/faq">জিজ্ঞাসা</Link>
              <Link className="keep" href="/en" hrefLang="en">EN</Link>
              <Link className="btn ink" href="/gifts/man-bhangano/make">ফ্রি বানাও</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                <p className="footer-logo">ছোট্ট <b>হাসি</b></p>
                <p style={{ maxWidth: 420 }}>ছোট্ট উপহার, মনে রাখার মতো হাসি। সব উপহার একদম ফ্রি, বাংলাদেশে তৈরি।</p>
              </div>
              <nav className="footer-col" aria-label="Footer">
                <h3>উপহার</h3>
                <Link href="/gifts">সব উপহার</Link>
                <Link href="/my-gifts">আমার উপহার</Link>
                <Link href="/about">আমাদের কথা</Link>
                <Link href="/faq">জিজ্ঞাসা</Link>
              </nav>
              <nav className="footer-col" aria-label="Legal">
                <h3>আরও</h3>
                <Link href="/contact">যোগাযোগ</Link>
                <Link href="/privacy">গোপনীয়তা</Link>
                <Link href="/terms">শর্তাবলি</Link>
                <Link href="/report">রিপোর্ট</Link>
                <Link href="/en" hrefLang="en">English</Link>
              </nav>
            </div>
            <div className="footer-base">
              <span>সব উপহার একদম ফ্রি · অ্যাকাউন্ট লাগবে না</span>
              <span>ছোট্ট হাসি · ঢাকা, বাংলাদেশ</span>
            </div>
          </div>
        </footer>
        <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}" }} />
      </body>
    </html>
  );
}
