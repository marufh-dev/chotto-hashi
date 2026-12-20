import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Noto_Serif_Bengali } from "next/font/google";
import { headers } from "next/headers";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AuthNav } from "@/components/Account";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const display = Noto_Serif_Bengali({ subsets: ["bengali", "latin"], weight: ["600", "800", "900"], variable: "--font-display", display: "swap" });
const body = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-body", display: "swap" });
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
  const en = pathname === "/en" || pathname.startsWith("/en/");
  const hdr = en ? settings.headerEn : settings.header;
  const ftr = en ? settings.footerEn : settings.footer;
  const siteName = en ? (settings.siteNameEn || settings.siteName) : settings.siteName;
  const prefix = en ? "/en" : "";
  const maintenance = settings.maintenance && !pathname.startsWith("/admin");
  const year = new Date().getFullYear();
  const vars = {
    "--verm": hex(settings.colors.primary, DEFAULTS.colors.primary),
    "--cobalt": hex(settings.colors.accent, DEFAULTS.colors.accent),
    "--mari": hex(settings.colors.marigold, DEFAULTS.colors.marigold),
  } as CSSProperties;

  return (
    <html lang={en ? "en" : "bn"} className={`${display.variable} ${body.variable}`}>
      <body style={vars}>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&display=swap" />
        {(settings.announcement ?? "").trim() && (
          <div className="announcement-bar" role="status">
            <div className="wrap">{settings.announcement}</div>
          </div>
        )}
        <header className="site">
          <div className="wrap header-in">
            <Link className="logo" href={en ? "/en" : "/"} aria-label={`${siteName} — ${en ? "home" : "হোম"}`}>
              <span className="logo-mark" aria-hidden>{hdr.logoLetter || siteName.trim().charAt(0) || "ছ"}</span>
              <span><SiteName name={siteName} /></span>
            </Link>
            <nav className="main" aria-label="Main">
              <Link href={`${prefix}/gifts`}>{hdr.navGifts}</Link>
              <Link href={`${prefix}/my-gifts`}>{hdr.navMine}</Link>
              <Link href={`${prefix}/faq`}>{hdr.navFaq}</Link>
              {!pathname.startsWith("/admin") && <AuthNav locale={en ? "en" : "bn"} />}
              <Link className="keep" href={en ? "/" : "/en"} hrefLang={en ? "bn" : "en"}>{hdr.langLabel}</Link>
              <Link className="btn ink" href={`${prefix}/gifts`}>{hdr.ctaText}</Link>
            </nav>
          </div>
        </header>
        <main>
          {maintenance ? (
            <div className="wrap maintenance">
              <p className="kicker">{siteName}</p>
              <h1>{en ? "A little makeover is on" : "একটু সাজগোজ চলছে"}</h1>
              <p className="maintenance-text">
                {en ? "The site is briefly down for maintenance. Come back soon — your gifts will be just as you left them." : "সাইটটা এখন রক্ষণাবেক্ষণের কাজে সাময়িক বন্ধ আছে। একটু পর আবার এসো — উপহারগুলো যেমন ছিল তেমনই থাকবে।"}
              </p>
              {settings.contactEmail && (
                <p>{en ? "Urgent? Write to" : "জরুরি দরকার হলে লেখো"}: <a className="link-under" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
              )}
            </div>
          ) : children}
        </main>
        <footer className="site">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                <p className="footer-logo"><SiteName name={siteName} /></p>
                <p style={{ maxWidth: 420 }}>{ftr.tagline}</p>
                {settings.contactEmail && (
                  <p><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
                )}
              </div>
              <nav className="footer-col" aria-label="Footer">
                <h2>{ftr.col1Heading}</h2>
                <Link href={`${prefix}/gifts`}>{ftr.linkGifts}</Link>
                <Link href={`${prefix}/my-gifts`}>{ftr.linkMine}</Link>
                <Link href={`${prefix}/about`}>{ftr.linkAbout}</Link>
                <Link href={`${prefix}/faq`}>{ftr.linkFaq}</Link>
              </nav>
              <nav className="footer-col" aria-label="Legal">
                <h2>{ftr.col2Heading}</h2>
                <Link href={`${prefix}/contact`}>{ftr.linkContact}</Link>
                <Link href={`${prefix}/privacy`}>{ftr.linkPrivacy}</Link>
                <Link href={`${prefix}/terms`}>{ftr.linkTerms}</Link>
                <Link href={`${prefix}/report`}>{ftr.linkReport}</Link>
                <Link href={en ? "/" : "/en"} hrefLang={en ? "bn" : "en"}>{ftr.linkEnglish}</Link>
                {(ftr.socialFacebook || settings.footer.socialFacebook) && <a href={ftr.socialFacebook || settings.footer.socialFacebook} target="_blank" rel="noopener noreferrer">Facebook</a>}
                {(ftr.socialInstagram || settings.footer.socialInstagram) && <a href={ftr.socialInstagram || settings.footer.socialInstagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
                {(ftr.socialYoutube || settings.footer.socialYoutube) && <a href={ftr.socialYoutube || settings.footer.socialYoutube} target="_blank" rel="noopener noreferrer">YouTube</a>}
              </nav>
            </div>
            <p className="footer-trust">
              {en
                ? "Your message, photo and voice note stay private — the admin cannot read them. Only a reported gift is checked, for moderation."
                : "তোমার বার্তা, ছবি আর ভয়েস নোট প্রাইভেট — অ্যাডমিন সেগুলো পড়তে পারে না। শুধু রিপোর্ট করা উপহারই যাচাই হয়।"}
              {" "}<Link href={`${prefix}/privacy`}>{en ? "How privacy works" : "গোপনীয়তা কীভাবে কাজ করে"}</Link>
            </p>
            <div className="footer-base">
              <span>{ftr.baseText}</span>
              <span>{siteName} · {ftr.locationText}</span>
            </div>
            <div className="footer-credit">
              <span>
                {ftr.builtWithText}{" "}
                {ftr.developerUrl
                  ? <a href={ftr.developerUrl} target="_blank" rel="noopener noreferrer">{ftr.developerName}</a>
                  : ftr.developerName}
              </span>
              <span>{ftr.copyrightText.replaceAll("{year}", String(year))}</span>
            </div>
          </div>
        </footer>
        <script dangerouslySetInnerHTML={{ __html: "if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}" }} />
      </body>
    </html>
  );
}
