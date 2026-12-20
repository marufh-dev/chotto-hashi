import type { Metadata } from "next";
import type { Locale, TemplateDef } from "@chotto/core";

/** Canonical production origin. Env overrides for previews; never localhost. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://chotto-hashi.vercel.app").replace(/\/$/, "");
export const OG_IMAGE = {
  url: `${SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "ছোট্ট হাসি — সব উপহার একদম ফ্রি",
};

/** Fit a meta description into 120–160 chars using real phrases only. */
export function fitDescription(full: string, shorter: string, locale: Locale): string {
  const pad = locale === "bn" ? " সব ফ্রি, অ্যাকাউন্ট লাগবে না।" : " All free, no account needed.";
  let text = full.length <= 160 ? full : shorter;
  while (text.length < 120) text += pad;
  if (text.length > 160) text = `${text.slice(0, 157).trimEnd()}…`;
  return text;
}

export function templateDescription(tpl: TemplateDef, locale: Locale): string {
  const t = tpl[locale];
  return locale === "bn"
    ? fitDescription(
        `ফ্রি ${t.name} উপহার: ${t.tagline}। “${t.demo.trim()}” নাম, বার্তা, ছবি আর ভয়েস নোট দিয়ে লিংক বানিয়ে পাঠাও, উত্তরও পাও।`,
        `ফ্রি ${t.name} উপহার: ${t.tagline}। নাম, বার্তা, ছবি, মিউজিক আর ভয়েস নোট দিয়ে অ্যানিমেটেড লিংক বানিয়ে প্রিয়জনকে পাঠাও, উত্তরও পেয়ে যাও।`,
        locale)
    : fitDescription(
        `Free ${t.name} gift: ${t.tagline}. “${t.demo.trim()}” Add a name, message, photo and voice note, send the link, get the reply.`,
        `Free ${t.name} gift: ${t.tagline}. Add a name, message, photo, music and voice note, send the animated link, and get their reply back.`,
        locale);
}

interface PageSeo {
  title: string;
  description: string;
  /** Path starting with /, e.g. /gifts or /en/gifts */
  path: string;
  locale?: Locale;
  /** Alternate-language path for hreflang, if the page exists in both. */
  altPath?: string;
  type?: "website" | "article";
}

/** Unique title/description/canonical/hreflang/OG/Twitter for one public page. */
export function pageMetadata({ title, description, path, locale = "bn", altPath, type = "website" }: PageSeo): Metadata {
  const languages: Record<string, string> = {};
  if (altPath) {
    languages[locale] = path;
    languages[locale === "bn" ? "en" : "bn"] = altPath;
    languages["x-default"] = locale === "bn" ? path : altPath;
  }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path, ...(altPath ? { languages } : {}) },
    openGraph: {
      title, description, type, url: `${SITE_URL}${path}`,
      siteName: locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi",
      locale: locale === "bn" ? "bn_BD" : "en_US",
      ...(altPath ? { alternateLocale: locale === "bn" ? "en_US" : "bn_BD" } : {}),
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    robots: { index: true, follow: true },
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ছোট্ট হাসি",
  alternateName: "Chotto Hashi",
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  slogan: "সব উপহার একদম ফ্রি",
  founder: { "@type": "Person", name: "Maruf H.", url: "https://github.com/marufh-dev" },
};

export const websiteLd = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi",
  url: locale === "bn" ? SITE_URL : `${SITE_URL}/en`,
  inLanguage: locale === "bn" ? "bn-BD" : "en",
  publisher: { "@type": "Organization", name: "ছোট্ট হাসি", url: SITE_URL },
});

export const webAppLd = (locale: Locale) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: locale === "bn" ? "ছোট্ট হাসি" : "Chotto Hashi",
  url: locale === "bn" ? SITE_URL : `${SITE_URL}/en`,
  applicationCategory: "EntertainmentApplication",
  operatingSystem: "Any",
  inLanguage: locale === "bn" ? "bn-BD" : "en",
  description: locale === "bn"
    ? "প্রিয়জনের নামে ফ্রি অ্যানিমেটেড সারপ্রাইজ উপহার বানিয়ে প্রাইভেট লিংক পাঠানোর ওয়েব অ্যাপ।"
    : "Web app for making free animated surprise gifts and sending them as a private link.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "BDT" },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem", position: i + 1, name: item.name, item: `${SITE_URL}${item.path}`,
  })),
});

export const itemListLd = (name: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((item, i) => ({
    "@type": "ListItem", position: i + 1, name: item.name, url: `${SITE_URL}${item.path}`,
  })),
});

export const faqLd = (qa: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: qa.map(([q, a]) => ({
    "@type": "Question", name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});
