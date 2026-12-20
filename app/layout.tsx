import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Noto_Serif_Bengali } from "next/font/google";
import { headers } from "next/headers";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AuthNav } from "@/components/Account";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const display = Noto_Serif_Bengali({ subsets: ["bengali", "latin"], weight: ["600", "800", "900"], variable: "--font-display", display: "swap" });
const body = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chotto-hashi.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার", template: "%s · ছোট্ট হাসি" },
  description: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ উপহার বানাও, প্রাইভেট লিংক পাঠাও, ওর উত্তর আর প্রতিক্রিয়া পেয়ে যাও। সব উপহার একদম ফ্রি, অ্যাকাউন্ট লাগবে না।",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  // Per-page canonical/OG/Twitter come from lib/seo pageMetadata(); the
  // layout intentionally sets none so private pages never inherit them.
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f7f1e3", colorScheme: "light", width: "device-width", initialScale: 1, viewportFit: "cover" };

import { DEFAULT_SETTINGS } from "@/lib/settings";
const DEFAULTS = DEFAULT_SETTINGS;
const hex = (value: string | undefined, fallback: string) =>
  value && /^#[0-9a-fA-F]{3,8}$/.test(value.trim()) ? value.trim() : fallback;

/** Site name with the last word in vermillion, poster style. */
function SiteName({ name }: { name: string }) {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return <>{name}</>;
  return <>{words.slice(0, -1).join(" ")} <b>{words[words.length - 1]}</b></>;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const loaded = await Promise.resolve().then(() => getSettings()).catch(() => null);
  const settings = loaded ?? DEFAULTS;
  const pathname = (await headers()).get("x-pathname") ?? "";
  const maintenance = settings.maintenance && !pathname.startsWith("/admin");
  const year = new Date().getFullYear();
  const vars = {
    "--verm": hex(settings.colors.primary, DEFAULTS.colors.primary),
    "--cobalt": hex(settings.colors.accent, DEFAULTS.colors.accent),
    "--mari": hex(settings.colors.marigold, DEFAULTS.colors.marigold),
  } as CSSProperties;

  return (
    <html lang={pathname === "/en" || pathname.startsWith("/en/") ? "en" : "bn"} className={`${display.variable} ${body.variable}`}>
      <body style={vars}>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" />
        {(settings.announcement ?? "").trim() && (
          <div className="announcement-bar" role="status">
            <div className="wrap">{settings.announcement}</div>
          </div>
        )}
        <header className="site">
          <div className="wrap header-in">
            <Link className="logo" href="/" aria-label={`${settings.siteName} — হোম`}>
              <span className="logo-mark" aria-hidden>{settings.header.logoLetter || settings.siteName.trim().charAt(0) || "ছ"}</span>
              <span><SiteName name={settings.siteName} /></span>
            </Link>
            <nav className="main" aria-label="Main">
              <Link href="/gifts">{settings.header.navGifts}</Link>
              <Link href="/my-gifts">{settings.header.navMine}</Link>
              <Link href="/faq">{settings.header.navFaq}</Link>
              <AuthNav />
              <Link className="keep" href="/en" hrefLang="en">{settings.header.langLabel}</Link>
              <Link className="btn ink" href="/gifts/man-bhangano/make">{settings.header.ctaText}</Link>
            </nav>
          </div>
        </header>
        <main>
          {maintenance ? (
            <div className="wrap maintenance">
              <p className="kicker">{settings.siteName}</p>
              <h1>একটু সাজগোজ চলছে</h1>
              <p className="maintenance-text">
                সাইটটা এখন রক্ষণাবেক্ষণের কাজে সাময়িক বন্ধ আছে। একটু পর আবার এসো — উপহারগুলো যেমন ছিল তেমনই থাকবে।
              </p>
              {settings.contactEmail && (
                <p>জরুরি দরকার হলে লেখো: <a className="link-under" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
              )}
            </div>
          ) : children}
        </main>
        <footer className="site">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                <p className="footer-logo"><SiteName name={settings.siteName} /></p>
                <p style={{ maxWidth: 420 }}>{settings.footer.tagline}</p>
                {settings.contactEmail && (
                  <p><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
                )}
              </div>
              <nav className="footer-col" aria-label="Footer">
                <h2>{settings.footer.col1Heading}</h2>
                <Link href="/gifts">{settings.footer.linkGifts}</Link>
                <Link href="/my-gifts">{settings.footer.linkMine}</Link>
                <Link href="/about">{settings.footer.linkAbout}</Link>
                <Link href="/faq">{settings.footer.linkFaq}</Link>
              </nav>
              <nav className="footer-col" aria-label="Legal">
                <h2>{settings.footer.col2Heading}</h2>
                <Link href="/contact">{settings.footer.linkContact}</Link>
                <Link href="/privacy">{settings.footer.linkPrivacy}</Link>
                <Link href="/terms">{settings.footer.linkTerms}</Link>
                <Link href="/report">{settings.footer.linkReport}</Link>
                <Link href="/en" hrefLang="en">{settings.footer.linkEnglish}</Link>
                {settings.footer.socialFacebook && <a href={settings.footer.socialFacebook} target="_blank" rel="noopener noreferrer">Facebook</a>}
                {settings.footer.socialInstagram && <a href={settings.footer.socialInstagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
                {settings.footer.socialYoutube && <a href={settings.footer.socialYoutube} target="_blank" rel="noopener noreferrer">YouTube</a>}
              </nav>
            </div>
            <div className="footer-base">
              <span>{settings.footer.baseText}</span>
              <span>{settings.siteName} · {settings.footer.locationText}</span>
            </div>
            <div className="footer-credit">
              <span>
                {settings.footer.builtWithText}{" "}
                {settings.footer.developerUrl
                  ? <a href={settings.footer.developerUrl} target="_blank" rel="noopener noreferrer">{settings.footer.developerName}</a>
                  : settings.footer.developerName}
              </span>
              <span>{settings.footer.copyrightText.replaceAll("{year}", String(year))}</span>
            </div>
          </div>
        </footer>
        <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}" }} />
      </body>
    </html>
  );
}
