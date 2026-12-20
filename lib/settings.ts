import { TEMPLATES, type Locale, type TemplateDef } from "@chotto/core";
import { getSettingValue, setSettingValue, syncDisabledTemplates } from "./store";

// Site settings, editable from /admin (grouped sections, save per section).
// Stored as one jsonb row in the settings table under key "site" (memory
// fallback without Supabase env). The admin password hash lives under a
// separate key ("admin_auth") and is never part of this shape, so
// GET /api/settings can return it verbatim. Defaults = current site content,
// so nothing changes visually until Maruf edits something.

export interface HomeCopy {
  kicker: string; headline1: string; headlineAccent1: string; headlineAccent2: string;
  subtext: string; ctaText: string; browseText: string;
  marqueeItems: string[]; stats: { value: string; label: string }[];
  pickHeading: string; pickNote: string; howHeading: string;
  steps: { title: string; text: string }[];
  faqHeading: string; faqPreview: { q: string; a: string }[];
}
export interface CatalogCopy { heading: string; sticker: string; subtext: string; searchPlaceholder: string; }
export interface TemplateOverride { nameBn: string; descBn: string; nameEn: string; descEn: string; }

export interface HeaderCopy { logoLetter: string; navGifts: string; navMine: string; navFaq: string; ctaText: string; langLabel: string; }
export interface FooterCopy {
  tagline: string; baseText: string; locationText: string;
  builtWithText: string; developerName: string; developerUrl: string; copyrightText: string;
  col1Heading: string; linkGifts: string; linkMine: string; linkAbout: string; linkFaq: string;
  col2Heading: string; linkContact: string; linkPrivacy: string; linkTerms: string; linkReport: string; linkEnglish: string;
  socialFacebook: string; socialInstagram: string; socialYoutube: string;
}
export interface Settings {
  siteName: string; siteNameEn: string; tagline: string; announcement: string;
  contactEmail: string; contactPhone: string; contactAddress: string;
  maintenance: boolean;
  colors: { primary: string; accent: string; marigold: string };
  disabledTemplates: string[];
  header: HeaderCopy; headerEn: HeaderCopy;
  footer: FooterCopy; footerEn: FooterCopy;
  home: { bn: HomeCopy; en: HomeCopy };
  catalog: { bn: CatalogCopy; en: CatalogCopy };
  pages: {
    aboutTitle: string; aboutBody: string;
    contactTitle: string; contactBody: string;
    faqTitle: string; faqItems: { q: string; a: string }[];
    privacyTitle: string; privacyBody: string;
    termsTitle: string; termsBody: string;
  };
  templateOverrides: Record<string, TemplateOverride>;
  // legacy mirrors (old stored rows / old clients)
  heroTitle: string; heroSub: string; footerText: string;
}

const HOME_BN: HomeCopy = {
  kicker: "সব উপহার একদম ফ্রি", headline1: "ছোট্ট উপহার,", headlineAccent1: "বড়", headlineAccent2: "হাসি।",
  subtext: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ বানাও, লিংকটা পাঠিয়ে দাও, ওর সাড়াটাও পেয়ে যাও। অ্যাকাউন্ট নেই, পেমেন্ট নেই।",
  ctaText: "ফ্রি উপহার বানাও", browseText: "সব দেখো",
  marqueeItems: ["সব ফ্রি", "অ্যাকাউন্ট লাগবে না", "লিংক পাঠাও, হাসি পাও", "১৬টা টেমপ্লেট"],
  stats: [{ value: "১৬", label: "টেমপ্লেট" }, { value: "০৳", label: "সবসময় ফ্রি" }, { value: "২ মিনিট", label: "বানাতে লাগে" }],
  pickHeading: "কী বলতে চাও?", pickNote: "প্রতিটা কার্ডই একটা ছোট্ট সিনেমা",
  howHeading: "কীভাবে কাজ করে",
  steps: [
    { title: "বানাও", text: "নাম, বার্তা, ছবি আর থিম বেছে লাইভ প্রিভিউ দেখো।" },
    { title: "পাঠাও", text: "WhatsApp বা Messenger এ প্রাইভেট লিংক পাঠাও।" },
    { title: "সাড়া পাও", text: "ও খুললে, উত্তর দিলে, ম্যানেজ পেজে সব দেখতে পাবে।" },
  ],
  faqHeading: "সাধারণ জিজ্ঞাসা",
  faqPreview: [
    { q: "সত্যিই ফ্রি?", a: "হ্যাঁ। সব টেমপ্লেট, ছবি, মিউজিক, ভয়েস নোট, সব ফ্রি।" },
    { q: "অ্যাকাউন্ট লাগবে?", a: "না। লিংক বানিয়ে পাঠালেই হলো। ম্যানেজ লিংকটা যত্নে রাখো।" },
    { q: "লিংক কতদিন থাকবে?", a: "তুমি বেছে নিতে পারবে, সর্বোচ্চ এক বছর। পরে বাড়ানোও যাবে।" },
  ],
};
const HOME_EN: HomeCopy = {
  kicker: "Every gift is free", headline1: "A little gift,", headlineAccent1: "a big", headlineAccent2: "smile.",
  subtext: "Make an animated surprise in their name, send the link, and get their reply back. No account, no payment.",
  ctaText: "Create a free gift", browseText: "Browse all",
  marqueeItems: ["ALL FREE", "NO ACCOUNT", "SEND A LINK, GET A SMILE", "16 TEMPLATES"],
  stats: [{ value: "16", label: "templates" }, { value: "0", label: "always free" }, { value: "2 min", label: "to make one" }],
  pickHeading: "What do you want to say?", pickNote: "Every card is a tiny film",
  howHeading: "How it works",
  steps: [
    { title: "Make", text: "Pick name, message, photo and theme with a live preview." },
    { title: "Send", text: "Send the private link on WhatsApp or Messenger." },
    { title: "Get the reply", text: "Opens and replies appear on your manage page." },
  ],
  faqHeading: "Common questions",
  faqPreview: [
    { q: "Really free?", a: "Yes. Every template, photo, music and voice note is free." },
    { q: "Need an account?", a: "No. Create, send, done. Keep your manage link safe." },
    { q: "How long does the link live?", a: "You choose, up to one year, extendable later." },
  ],
};

export const DEFAULT_SETTINGS: Settings = {
  siteName: "ছোট্ট হাসি", siteNameEn: "Chotto Hashi",
  tagline: "ছোট্ট উপহার, মনে রাখার মতো হাসি।",
  announcement: "",
  contactEmail: "",
  contactPhone: "",
  contactAddress: "",
  maintenance: false,
  colors: { primary: "#e23a1e", accent: "#1d3fae", marigold: "#f2a007" },
  disabledTemplates: [],
  header: { logoLetter: "ছ", navGifts: "সব উপহার", navMine: "আমার উপহার", navFaq: "জিজ্ঞাসা", ctaText: "ফ্রি বানাও", langLabel: "EN" },
  footer: {
    tagline: "ছোট্ট উপহার, মনে রাখার মতো হাসি।",
    baseText: "ছোট্ট উপহার, মনে রাখার মতো হাসি। সব উপহার একদম ফ্রি, বাংলাদেশে তৈরি।",
    locationText: "ঢাকা, বাংলাদেশ",
    builtWithText: "Built with passion by", developerName: "Maruf H.",
    developerUrl: "https://marufh-dev.vercel.app",
    copyrightText: "© {year} Maruf H. · ছোট্ট হাসি",
    col1Heading: "উপহার", linkGifts: "সব উপহার", linkMine: "আমার উপহার", linkAbout: "আমাদের কথা", linkFaq: "জিজ্ঞাসা",
    col2Heading: "আরও", linkContact: "যোগাযোগ", linkPrivacy: "গোপনীয়তা", linkTerms: "শর্তাবলি", linkReport: "রিপোর্ট", linkEnglish: "English",
    socialFacebook: "", socialInstagram: "", socialYoutube: "",
  },
  headerEn: { logoLetter: "ছ", navGifts: "All gifts", navMine: "My gifts", navFaq: "FAQ", ctaText: "Make it free", langLabel: "বাং" },
  footerEn: {
    tagline: "A little gift, a smile to remember.",
    baseText: "A little gift, a smile to remember. Every gift is free, made in Bangladesh.",
    locationText: "Dhaka, Bangladesh",
    builtWithText: "Built with passion by", developerName: "Maruf H.",
    developerUrl: "https://marufh-dev.vercel.app",
    copyrightText: "© {year} Maruf H. · Chotto Hashi",
    col1Heading: "Gifts", linkGifts: "All gifts", linkMine: "My gifts", linkAbout: "About", linkFaq: "FAQ",
    col2Heading: "More", linkContact: "Contact", linkPrivacy: "Privacy", linkTerms: "Terms", linkReport: "Report", linkEnglish: "বাংলা",
    socialFacebook: "", socialInstagram: "", socialYoutube: "",
  },
  home: { bn: HOME_BN, en: HOME_EN },
  catalog: {
    bn: { heading: "সব উপহার", sticker: "16 টা টেমপ্লেট, সব ফ্রি", subtext: "", searchPlaceholder: "খুঁজো: জন্মদিন, মাফ, ঈদ…" },
    en: { heading: "All gifts", sticker: "16 templates, all free", subtext: "", searchPlaceholder: "Search: birthday, sorry, Eid…" },
  },
  pages: {
    aboutTitle: "ছোট্ট হাসি কেন?",
    aboutBody: "বড় উপহার কেনার সামর্থ্য সবার সবসময় থাকে না, কিন্তু প্রিয়জনকে হাসানোর ইচ্ছাটা থাকে। ছোট্ট হাসি সেই ইচ্ছাটাকেই একটা অ্যানিমেটেড লিংকে বদলে দেয়, একদম ফ্রি।\n\nবাংলাদেশের মানুষের জন্য, বাংলায় তৈরি। মা-বাবা, শিক্ষক, বন্ধু, প্রিয়জন, সবার জন্যই এখানে কিছু না কিছু আছে।",
    contactTitle: "যোগাযোগ",
    contactBody: "খারাপ কনটেন্ট দেখলে উপহারের পেজের রিপোর্ট বাটন ব্যবহার করো, সবচেয়ে দ্রুত ব্যবস্থা নেওয়া যাবে।",
    faqTitle: "সাধারণ জিজ্ঞাসা",
    faqItems: [
      { q: "সত্যিই সব ফ্রি?", a: "হ্যাঁ। সব টেমপ্লেট, ছবি, মিউজিক আর ভয়েস নোট ফ্রি। পেমেন্ট গেটওয়েই নেই।" },
      { q: "অ্যাকাউন্ট লাগবে?", a: "না। উপহার বানালে প্রাইভেট লিংক আর গোপন ম্যানেজ লিংক পাবে। ম্যানেজ লিংকটা যত্নে রাখো।" },
      { q: "লিংক হারিয়ে ফেললে?", a: "একই ডিভাইসে আমার উপহার পেজে পাবে। ম্যানেজ লিংক থাকলে সেখান থেকেও সব দেখা যাবে।" },
      { q: "লিংক কতদিন থাকে?", a: "বানানোর সময় বেছে নিতে পারবে, সর্বোচ্চ এক বছর। ম্যানেজ পেজ থেকে মেয়াদ বাড়ানো যায়।" },
      { q: "কে খুলতে পারবে?", a: "লিংক যার কাছে যাবে সে-ই। তাই পাবলিক পোস্ট কোরো না।" },
      { q: "খারাপ কিছু পেলে?", a: "প্রতিটা উপহারে রিপোর্ট বাটন আছে। রিপোর্ট পেলে আমরা দেখে ব্যবস্থা নেব।" },
      { q: "অ্যাডমিন কি আমার বার্তা পড়তে পারে?", a: "না। অ্যাডমিন প্যানেলে শুধু হিসাবের তথ্য থাকে — সংখ্যা, টেমপ্লেট, অবস্থা, তারিখ আর আংশিক ঢাকা ইমেইল। বার্তা, ছবি, ভয়েস, উত্তর আর পুরো নাম অ্যাডমিন দেখতে পারে না। শুধু প্রাপক রিপোর্ট করলে সেই উপহারের বার্তা মডারেশনে দেখা যায়, ব্যবস্থা নেওয়ার জন্য।" },
    ],
    privacyTitle: "গোপনীয়তা নীতি",
    privacyBody: "আমরা শুধু উপহারটা চালাতে যা লাগে তাই রাখি: প্রেরক ও প্রাপকের নাম, বার্তা, টেমপ্লেটের পছন্দ, মিউজিক, আর তুমি দিলে ছবি, ভয়েস নোট, ইমেইল বা মোবাইল। অ্যাকাউন্ট খুললে নাম, ইমেইল আর হ্যাশ করা পাসওয়ার্ড থাকে — আসল পাসওয়ার্ড কখনো রাখা হয় না।\n\nঅ্যাডমিন যা দেখতে পারে: শুধু হিসাবের তথ্য — মোট উপহার ও ব্যবহারকারীর সংখ্যা, কোন টেমপ্লেট, উপহারের অবস্থা, তারিখ, কতবার খোলা হয়েছে, রিপোর্টের সংখ্যা ও অবস্থা, আর নিষিদ্ধ করার জন্য আংশিক ঢাকা ইমেইল (যেমন du***@example.com)।\n\nঅ্যাডমিন যা দেখতে পারে না: তোমার বার্তার লেখা, ছবি, ভয়েস নোট, উত্তর বা কথোপকথন, শর্তের লেখা, পুরো ইমেইল ঠিকানা, আর প্রেরক-প্রাপকের পুরো নাম — এগুলো অ্যাডমিন প্যানেলেই পাঠানো হয় না।\n\nএকটাই ব্যতিক্রম: প্রাপক যদি কোনো উপহার রিপোর্ট করে, তাহলে ব্যবস্থা নেওয়ার জন্য শুধু সেই রিপোর্ট করা উপহারের বার্তাটা মডারেশনে দেখা যায়। রিপোর্ট ছাড়া কোনো উপহারের ভেতরের লেখা অ্যাডমিন দেখতে পারে না।\n\nউপহারের লিংক প্রাইভেট এবং সার্চ ইঞ্জিনে দেখানো হয় না। তবে লিংক যার কাছে যাবে, সে খুলতে পারবে — তাই লিংক পাবলিক পোস্ট কোরো না, আর গোপন ম্যানেজ লিংক কারো সঙ্গে শেয়ার কোরো না।\n\nতোমার তথ্য বিক্রি করা হয় না, বিজ্ঞাপনের জন্য ব্যবহারও হয় না। ম্যানেজ পেজ থেকে যেকোনো সময় লিংক বন্ধ (রিভোক) বা উপহার পুরোপুরি মুছে ফেলতে পারো। মেয়াদ শেষ হলে উপহার আর খুলবে না।\n\nস্প্যাম ঠেকাতে রেট লিমিট ব্যবহার হয়। ইমেইল নোটিফিকেশন শুধু তুমি ইমেইল দিলে এবং সার্ভিস চালু থাকলে পাঠানো হয়।",
    termsTitle: "শর্তাবলি",
    termsBody: "ছোট্ট হাসি ফ্রি ব্যক্তিগত উপহার বানানোর সার্ভিস। হয়রানি, হুমকি, প্রতারণা বা অন্যের ক্ষতি হয় এমন কনটেন্ট পাঠানো যাবে না।\n\nতুমি যা লিখবে বা আপলোড করবে তার দায় তোমার। রিপোর্ট পেলে আমরা উপহার বন্ধ করে দিতে পারি।\n\nলিংক সর্বোচ্চ এক বছর থাকে, ম্যানেজ পেজ থেকে বাড়ানো যায়। সার্ভিস যেমন আছে তেমনই দেওয়া হয়, কোনো গ্যারান্টি ছাড়া। বাংলাদেশের আইন প্রযোজ্য।",
  },
  templateOverrides: {},
  heroTitle: "ছোট্ট উপহার, বড় হাসি।",
  heroSub: HOME_BN.subtext,
  footerText: "ছোট্ট উপহার, মনে রাখার মতো হাসি। সব উপহার একদম ফ্রি, বাংলাদেশে তৈরি।",
};

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KNOWN_TEMPLATES = new Set(TEMPLATES.map(t => t.slug));
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const bad = { ok: false as const, error: "invalid_settings" };

function normalizeHex(v: string): string {
  const h = v.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}
function validUrl(v: string): boolean {
  if (!v) return true;
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
}
// String field with cap; returns null on type/length violation.
function str(v: unknown, cap: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length > cap ? null : t;
}
// Merge known string keys of a section object into target; false = invalid.
function mergeStrings(target: Record<string, unknown>, src: unknown, caps: Record<string, number>): boolean {
  if (src === undefined) return true;
  if (!isObj(src)) return false;
  for (const [key, cap] of Object.entries(caps)) {
    if (src[key] === undefined) continue;
    const v = str(src[key], cap);
    if (v === null) return false;
    target[key] = v;
  }
  return true;
}
function mergePairs(target: { q: string; a: string }[], src: unknown, max: number, qCap: number, aCap: number): { q: string; a: string }[] | null {
  if (src === undefined) return target;
  if (!Array.isArray(src) || src.length > max) return null;
  const out: { q: string; a: string }[] = [];
  for (const item of src) {
    if (!isObj(item)) return null;
    const q = str(item.q, qCap), a = str(item.a, aCap);
    if (q === null || a === null) return null;
    if (q || a) out.push({ q, a });
  }
  return out;
}
function mergeHome(target: HomeCopy, src: unknown): boolean {
  if (src === undefined) return true;
  if (!isObj(src)) return false;
  if (!mergeStrings(target as unknown as Record<string, unknown>, src, {
    kicker: 80, headline1: 80, headlineAccent1: 40, headlineAccent2: 40, subtext: 400,
    ctaText: 60, browseText: 60, pickHeading: 100, pickNote: 160, howHeading: 100, faqHeading: 100,
  })) return false;
  if (src.marqueeItems !== undefined) {
    if (!Array.isArray(src.marqueeItems) || src.marqueeItems.length > 10) return false;
    const items: string[] = [];
    for (const m of src.marqueeItems) { const v = str(m, 80); if (v === null) return false; if (v) items.push(v); }
    target.marqueeItems = items;
  }
  if (src.stats !== undefined) {
    if (!Array.isArray(src.stats) || src.stats.length > 6) return false;
    const stats: { value: string; label: string }[] = [];
    for (const s of src.stats) {
      if (!isObj(s)) return false;
      const value = str(s.value, 30), label = str(s.label, 60);
      if (value === null || label === null) return false;
      if (value || label) stats.push({ value, label });
    }
    target.stats = stats;
  }
  if (src.steps !== undefined) {
    if (!Array.isArray(src.steps) || src.steps.length > 6) return false;
    const steps: { title: string; text: string }[] = [];
    for (const s of src.steps) {
      if (!isObj(s)) return false;
      const title = str(s.title, 80), text = str(s.text, 300);
      if (title === null || text === null) return false;
      if (title || text) steps.push({ title, text });
    }
    target.steps = steps;
  }
  const faq = mergePairs(target.faqPreview, src.faqPreview, 10, 200, 600);
  if (!faq) return false;
  target.faqPreview = faq;
  return true;
}

/** Merge an untrusted partial (one admin section, or a whole stored row)
 *  over a base and validate. Strict: bad color/email/URL or over-long
 *  strings are an error the admin sees. Unknown keys are ignored. */
export function validateSettings(
  input: unknown,
  base: Settings = DEFAULT_SETTINGS,
): { ok: true; value: Settings } | { ok: false; error: string } {
  if (!isObj(input)) return bad;
  const r = input;
  const out = clone(base);

  if (!mergeStrings(out as unknown as Record<string, unknown>, r, {
    siteName: 60, siteNameEn: 60, tagline: 200, announcement: 300, contactEmail: 120,
    contactPhone: 40, contactAddress: 300, heroTitle: 160, heroSub: 400, footerText: 300,
  })) return bad;
  if (!out.siteName) return bad;
  if (out.contactEmail && !EMAIL.test(out.contactEmail)) return bad;
  if (r.maintenance !== undefined) {
    if (typeof r.maintenance !== "boolean") return bad;
    out.maintenance = r.maintenance;
  }
  if (r.colors !== undefined) {
    if (!isObj(r.colors)) return bad;
    for (const key of ["primary", "accent", "marigold"] as const) {
      if (r.colors[key] === undefined) continue;
      const v = str(r.colors[key], 7);
      if (v === null || !HEX.test(v)) return bad;
      out.colors[key] = normalizeHex(v);
    }
  }
  if (r.disabledTemplates !== undefined) {
    if (!Array.isArray(r.disabledTemplates)) return bad;
    out.disabledTemplates = [...new Set(
      r.disabledTemplates.filter((s): s is string => typeof s === "string" && KNOWN_TEMPLATES.has(s)),
    )];
  }
  const headerCaps = { logoLetter: 4, navGifts: 60, navMine: 60, navFaq: 60, ctaText: 60, langLabel: 12 };
  if (!mergeStrings(out.header as unknown as Record<string, unknown>, r.header, headerCaps)) return bad;
  if (!mergeStrings(out.headerEn as unknown as Record<string, unknown>, r.headerEn, headerCaps)) return bad;
  const footerCaps = {
    tagline: 300, baseText: 300, locationText: 120, builtWithText: 120, developerName: 80,
    developerUrl: 300, copyrightText: 200, col1Heading: 60, linkGifts: 60, linkMine: 60,
    linkAbout: 60, linkFaq: 60, col2Heading: 60, linkContact: 60, linkPrivacy: 60,
    linkTerms: 60, linkReport: 60, linkEnglish: 60,
    socialFacebook: 300, socialInstagram: 300, socialYoutube: 300,
  };
  if (!mergeStrings(out.footer as unknown as Record<string, unknown>, r.footer, footerCaps)) return bad;
  if (!mergeStrings(out.footerEn as unknown as Record<string, unknown>, r.footerEn, footerCaps)) return bad;
  for (const f of [out.footer, out.footerEn])
    for (const url of [f.developerUrl, f.socialFacebook, f.socialInstagram, f.socialYoutube])
      if (!validUrl(url)) return bad;

  if (r.home !== undefined) {
    if (!isObj(r.home)) return bad;
    if (!mergeHome(out.home.bn, r.home.bn)) return bad;
    if (!mergeHome(out.home.en, r.home.en)) return bad;
  }
  if (r.catalog !== undefined) {
    if (!isObj(r.catalog)) return bad;
    const caps = { heading: 100, sticker: 100, subtext: 300, searchPlaceholder: 120 };
    if (!mergeStrings(out.catalog.bn as unknown as Record<string, unknown>, r.catalog.bn, caps)) return bad;
    if (!mergeStrings(out.catalog.en as unknown as Record<string, unknown>, r.catalog.en, caps)) return bad;
  }
  if (r.pages !== undefined) {
    if (!isObj(r.pages)) return bad;
    if (!mergeStrings(out.pages as unknown as Record<string, unknown>, r.pages, {
      aboutTitle: 120, aboutBody: 6000, contactTitle: 120, contactBody: 3000,
      faqTitle: 120, privacyTitle: 120, privacyBody: 12000, termsTitle: 120, termsBody: 12000,
    })) return bad;
    const faq = mergePairs(out.pages.faqItems, r.pages.faqItems, 30, 300, 1500);
    if (!faq) return bad;
    out.pages.faqItems = faq;
  }
  if (r.templateOverrides !== undefined) {
    if (!isObj(r.templateOverrides)) return bad;
    for (const [slug, v] of Object.entries(r.templateOverrides)) {
      if (!KNOWN_TEMPLATES.has(slug)) continue;
      if (v === null) { delete out.templateOverrides[slug]; continue; }
      if (!isObj(v)) return bad;
      const cur: TemplateOverride = out.templateOverrides[slug] ?? { nameBn: "", descBn: "", nameEn: "", descEn: "" };
      if (!mergeStrings(cur as unknown as Record<string, unknown>, v, {
        nameBn: 80, descBn: 200, nameEn: 80, descEn: 200,
      })) return bad;
      if (cur.nameBn || cur.descBn || cur.nameEn || cur.descEn) out.templateOverrides[slug] = cur;
      else delete out.templateOverrides[slug];
    }
  }

  // Legacy mirrors stay in sync for any old client still reading them.
  out.heroTitle = `${out.home.bn.headline1} ${out.home.bn.headlineAccent1} ${out.home.bn.headlineAccent2}`.trim();
  out.heroSub = out.home.bn.subtext;
  out.footerText = out.footer.baseText;
  return { ok: true, value: out };
}

/** Lenient read: stored value merged over defaults; a corrupt row falls
 *  back to defaults so the public site never breaks. Old rows (pre-expansion
 *  shape) are upgraded: their heroTitle/heroSub/footerText/tagline win. */
export async function getSettings(): Promise<Settings> {
  let stored: unknown = null;
  try { stored = await getSettingValue("site"); } catch { stored = null; }
  let settings: Settings;
  if (isObj(stored)) {
    const upgraded = clone(stored) as Record<string, unknown>;
    if (!isObj(upgraded.home) && (typeof upgraded.heroSub === "string" || typeof upgraded.heroTitle === "string")) {
      upgraded.home = { bn: { subtext: typeof upgraded.heroSub === "string" ? upgraded.heroSub : undefined } };
    }
    if (!isObj(upgraded.footer)) {
      upgraded.footer = {
        ...(typeof upgraded.footerText === "string" ? { baseText: upgraded.footerText } : {}),
        ...(typeof upgraded.tagline === "string" ? { tagline: upgraded.tagline } : {}),
      };
    }
    const parsed = validateSettings(upgraded);
    settings = parsed.ok ? parsed.value : clone(DEFAULT_SETTINGS);
  } else {
    settings = clone(DEFAULT_SETTINGS);
  }
  // Privacy-copy upgrade for rows saved before the admin-minimization
  // promise existed: append, never overwrite Maruf's own edits.
  if (!settings.pages.privacyBody.includes("অ্যাডমিন যা দেখতে পারে না")) {
    settings.pages.privacyBody += "\n\nঅ্যাডমিন যা দেখতে পারে: শুধু হিসাবের তথ্য — সংখ্যা, টেমপ্লেট, অবস্থা, তারিখ, রিপোর্টের সংখ্যা, আর নিষিদ্ধ করার জন্য আংশিক ঢাকা ইমেইল। অ্যাডমিন যা দেখতে পারে না: বার্তার লেখা, ছবি, ভয়েস নোট, উত্তর বা কথোপকথন, শর্তের লেখা, পুরো ইমেইল আর প্রেরক-প্রাপকের পুরো নাম। একটাই ব্যতিক্রম: প্রাপক রিপোর্ট করলে শুধু সেই উপহারের বার্তা মডারেশনে দেখা যায়। ম্যানেজ পেজ থেকে যেকোনো সময় লিংক বন্ধ বা উপহার মুছে ফেলতে পারো।";
  }
  if (!settings.pages.faqItems.some(i => i.q.includes("অ্যাডমিন"))) {
    settings.pages.faqItems = [...settings.pages.faqItems,
      { q: "অ্যাডমিন কি আমার বার্তা পড়তে পারে?", a: "না। অ্যাডমিন প্যানেলে শুধু হিসাবের তথ্য থাকে — সংখ্যা, টেমপ্লেট, অবস্থা, তারিখ আর আংশিক ঢাকা ইমেইল। বার্তা, ছবি, ভয়েস, উত্তর আর পুরো নাম অ্যাডমিন দেখতে পারে না। শুধু প্রাপক রিপোর্ট করলে সেই উপহারের বার্তা মডারেশনে দেখা যায়, ব্যবস্থা নেওয়ার জন্য।" }];
  }
  if (settings.contactEmail.endsWith(".example")) settings.contactEmail = "";
  // Footer credit now links to the portfolio; upgrade rows saved with the
  // old GitHub URL so the live footer flips without an admin edit.
  for (const f of [settings.footer, settings.footerEn])
    if (f.developerUrl === "https://github.com/marufh-dev") f.developerUrl = "https://marufh-dev.vercel.app";
  syncDisabledTemplates(settings.disabledTemplates);
  return settings;
}

export async function saveSettings(input: unknown): Promise<{ ok: true; value: Settings } | { ok: false; error: string }> {
  const current = await getSettings();
  const parsed = validateSettings(input, current);
  if (!parsed.ok) return parsed;
  await setSettingValue("site", parsed.value);
  syncDisabledTemplates(parsed.value.disabledTemplates);
  return parsed;
}

export { tplDisplay } from "./display";

/** Split an editable body text into paragraphs (blank line = new paragraph). */
export function paragraphs(body: string): string[] {
  return body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
}
