// Shared core: reused by web now, Expo/React Native later. No DOM, no secrets.
export type Locale = "bn" | "en";
export type Occasion = "love" | "birthday" | "sorry" | "friendship" | "family" | "wedding" | "eid" | "falgun" | "celebration" | "free";
export interface TemplateDef {
  slug: string; occasion: Occasion; hue: number; motif: string; interaction: string;
  bn: { name: string; tagline: string; demo: string };
  en: { name: string; tagline: string; demo: string };
  fields: string[]; reply: boolean;
}
export const TEMPLATES: TemplateDef[] = [
  { slug:"man-bhangano", occasion:"sorry", hue:350, motif:"heart", interaction:"runaway-no", reply:true, fields:["condition"],
    bn:{name:"মান ভাঙানো",tagline:"রাগ ভাঙবে, শর্তসহ",demo:"শেষ ফুচকাটা খেয়ে ফেলেছি, মাফ করবে?"}, en:{name:"Forgive Me",tagline:"Melt the anger, with conditions",demo:"I ate the last fuchka. Forgive me?"} },
  { slug:"birthday-countdown", occasion:"birthday", hue:38, motif:"cake", interaction:"countdown", reply:true, fields:["age"],
    bn:{name:"জন্মদিন কাউন্টডাউন",tagline:"মাঝরাতের সারপ্রাইজ",demo:"আর মাত্র কয়েক সেকেন্ড, তারপর কেক! "}, en:{name:"Birthday Countdown",tagline:"A midnight surprise",demo:"Seconds to go, then cake!"} },
  { slug:"best-person-award", occasion:"family", hue:46, motif:"trophy", interaction:"spotlight", reply:true, fields:["awardTitle"],
    bn:{name:"সেরা মানুষ অ্যাওয়ার্ড",tagline:"মা, বাবা, শিক্ষক বা প্রিয়জন",demo:"বছরের সেরা মানুষের নাম ঘোষণা হচ্ছে"}, en:{name:"Best Person Award",tagline:"For parent, teacher or favourite human",demo:"Announcing the best person of the year"} },
  { slug:"open-when-letter", occasion:"love", hue:262, motif:"envelope", interaction:"sealed-letter", reply:true, fields:[],
    bn:{name:"খোলার চিঠি",tagline:"সিল করা খাম, মনের কথা",demo:"মন খারাপ হলে এই খামটা খুলো"}, en:{name:"Open-When Letter",tagline:"A sealed envelope of feelings",demo:"Open this when you miss me"} },
  { slug:"promise-coupons", occasion:"love", hue:168, motif:"ticket", interaction:"coupons", reply:true, fields:["coupons"],
    bn:{name:"প্রমিজ কুপন",tagline:"ছিঁড়ে নাও, কথা রাখব",demo:"এক প্লেট ফুচকা, যখন চাইবে"}, en:{name:"Promise Coupons",tagline:"Tear one off, I will keep my word",demo:"One plate of fuchka, whenever you ask"} },
  { slug:"scratch-surprise", occasion:"celebration", hue:190, motif:"sparkle", interaction:"scratch", reply:true, fields:[],
    bn:{name:"স্ক্র্যাচ সারপ্রাইজ",tagline:"ঘষলেই চমক",demo:"এখানে ঘষো, লুকানো কথা আছে"}, en:{name:"Scratch Surprise",tagline:"Scratch to reveal",demo:"Scratch here, something is hidden"} },
  { slug:"funny-certificate", occasion:"friendship", hue:96, motif:"seal", interaction:"certificate", reply:false, fields:["awardTitle"],
    bn:{name:"মজার সনদ",tagline:"বন্ধুকে রোস্ট, সিলসহ",demo:"জাতীয় ঘুম চ্যাম্পিয়ন"}, en:{name:"Funny Certificate",tagline:"Roast a friend, with a seal",demo:"National Sleep Champion"} },
  { slug:"jar-of-reasons", occasion:"friendship", hue:20, motif:"jar", interaction:"jar", reply:true, fields:["reasons"],
    bn:{name:"কারণের জার",tagline:"একটা একটা করে নোট",demo:"তুমি হাসলে দিনটা ভালো যায়"}, en:{name:"Jar of Reasons",tagline:"Notes, one tap at a time",demo:"Your laugh fixes my day"} },
  { slug:"love-contract", occasion:"love", hue:330, motif:"contract", interaction:"contract", reply:true, fields:["clauses"],
    bn:{name:"ভালোবাসার চুক্তি",tagline:"সিন করে রিপ্লাই না দিলে শাস্তি",demo:"ধারা ১: রাগ হলে আগে খেয়ে নেবে"}, en:{name:"Love Contract",tagline:"Seen-no-reply is now punishable",demo:"Clause 1: eat first, argue later"} },
  { slug:"will-you-be-mine", occasion:"love", hue:318, motif:"ring", interaction:"choice", reply:true, fields:[],
    bn:{name:"আমার হবে?",tagline:"হ্যাঁ বলতেই হবে",demo:"সারাজীবন আমার পাশে থাকবে?"}, en:{name:"Will You Be Mine?",tagline:"Yes is the only real option",demo:"Stay beside me, always?"} },
  { slug:"eid-salami", occasion:"eid", hue:152, motif:"moon", interaction:"salami", reply:true, fields:["amount"],
    bn:{name:"ঈদ সালামি কার্ড",tagline:"খাম খুললেই সালামি",demo:"ঈদ মোবারক, সালামি রেডি"}, en:{name:"Eid Salami Card",tagline:"Open the envelope, get salami",demo:"Eid Mubarak, salami inside"} },
  { slug:"falgun-card", occasion:"falgun", hue:28, motif:"flower", interaction:"bloom", reply:true, fields:[],
    bn:{name:"ফাল্গুন কার্ড",tagline:"বসন্তের ফুল, তোমার নামে",demo:"ফাল্গুন এসেছে, তুমিও এসো"}, en:{name:"Falgun Card",tagline:"Spring flowers in your name",demo:"Spring is here, come closer"} },
  { slug:"our-year-recap", occasion:"celebration", hue:220, motif:"calendar", interaction:"recap", reply:true, fields:["memories"],
    bn:{name:"আমাদের বছর",tagline:"ঝগড়া, হাসি, আর প্রতিশ্রুতি",demo:"এ বছর ৪৭টা ঝগড়া, একটাও জিতিনি"}, en:{name:"Our Year Recap",tagline:"Fights, laughs and a promise",demo:"47 fights this year, I won none"} },
  { slug:"fortune-teller", occasion:"free", hue:278, motif:"crystal", interaction:"fortune", reply:false, fields:[],
    bn:{name:"ভাগ্য বলো",tagline:"ঝাঁকাও, ভাগ্য শোনো",demo:"আজ তোমার জন্য ভালো খবর আসছে"}, en:{name:"Fortune Teller",tagline:"Shake and hear your fortune",demo:"Good news is coming for you"} },
  { slug:"gift-box", occasion:"birthday", hue:8, motif:"box", interaction:"giftbox", reply:true, fields:[],
    bn:{name:"গিফট বক্স",tagline:"স্তরে স্তরে সারপ্রাইজ",demo:"বক্সটা খুললেই বুঝবে"}, en:{name:"Gift Box Surprise",tagline:"Layers of surprise",demo:"Open the box and see"} },
  { slug:"good-news-card", occasion:"celebration", hue:130, motif:"burst", interaction:"burst", reply:true, fields:["headline"],
    bn:{name:"সুসংবাদ কার্ড",tagline:"রেজাল্ট, চাকরি বা বড় খবর",demo:"পাস করেছি, প্রথমে তোমাকেই বললাম"}, en:{name:"Good News Card",tagline:"Results, jobs and big news",demo:"I passed, you hear it first"} },
];
export const OCCASIONS: { id: Occasion | "all"; bn: string; en: string }[] = [
  { id:"all", bn:"সব", en:"All" }, { id:"love", bn:"ভালোবাসা", en:"Love" },
  { id:"birthday", bn:"জন্মদিন", en:"Birthday" }, { id:"sorry", bn:"মাফ চাই", en:"Forgive me" },
  { id:"friendship", bn:"বন্ধুত্ব", en:"Friendship" }, { id:"family", bn:"পরিবার", en:"Family" },
  { id:"eid", bn:"ঈদ", en:"Eid" }, { id:"falgun", bn:"ফাল্গুন", en:"Falgun" },
  { id:"celebration", bn:"উদযাপন", en:"Celebration" }, { id:"free", bn:"ফ্রি মজা", en:"Free fun" },
];
export const RELATIONSHIPS = ["girlfriend","boyfriend","wife","husband","mother","father","brother","sister","best-friend","teacher","other"] as const;
export const THEMES = ["sunrise","mint","berry","sky"] as const;
export const MUSIC = ["none","piano","strings","lofi","celebration"] as const;

export interface GiftInput {
  templateSlug: string; locale: Locale; senderName: string; recipientName: string;
  relationship: string; message: string; theme: string; music: string;
  photoDataUrl?: string; voiceDataUrl?: string;
  unlockAt?: string; expiryDays: number; creatorEmail?: string; creatorMobile?: string;
  config: Record<string, string>;
}
export interface Gift extends GiftInput {
  id: string; publicSlug: string; status: "active" | "revoked" | "reported" | "expired";
  createdAt: number; expiresAt: number; openCount: number; noAttempts: number;
}
export interface GiftEvent { id: string; giftId: string; type: string; payload: Record<string, string>; createdAt: number; }

const clean = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";
export function validateGiftInput(raw: unknown): { ok: true; value: GiftInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "invalid_body" };
  const r = raw as Record<string, unknown>;
  const templateSlug = clean(r.templateSlug, 60);
  if (!TEMPLATES.some(t => t.slug === templateSlug)) return { ok: false, error: "unknown_template" };
  const recipientName = clean(r.recipientName, 60);
  const senderName = clean(r.senderName, 60);
  const message = clean(r.message, 1200);
  if (!recipientName || !senderName || !message) return { ok: false, error: "missing_fields" };
  const theme = (THEMES as readonly string[]).includes(clean(r.theme, 20)) ? clean(r.theme, 20) : "sunrise";
  const music = (MUSIC as readonly string[]).includes(clean(r.music, 20)) ? clean(r.music, 20) : "none";
  const relationship = (RELATIONSHIPS as readonly string[]).includes(clean(r.relationship, 30)) ? clean(r.relationship, 30) : "other";
  const locale: Locale = r.locale === "en" ? "en" : "bn";
  const photoDataUrl = clean(r.photoDataUrl, 400_000);
  if (photoDataUrl && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photoDataUrl)) return { ok: false, error: "bad_photo" };
  const voiceDataUrl = clean(r.voiceDataUrl, 600_000);
  if (voiceDataUrl && !/^data:audio\/(webm|mp4|mpeg|ogg);base64,[A-Za-z0-9+/=]+$/.test(voiceDataUrl)) return { ok: false, error: "bad_voice" };
  const unlockAt = clean(r.unlockAt, 40);
  if (unlockAt && Number.isNaN(Date.parse(unlockAt))) return { ok: false, error: "bad_unlock" };
  const expiryDays = [7, 30, 90, 365].includes(Number(r.expiryDays)) ? Number(r.expiryDays) : 365;
  const creatorEmail = clean(r.creatorEmail, 120);
  if (creatorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(creatorEmail)) return { ok: false, error: "bad_email" };
  const creatorMobile = clean(r.creatorMobile, 20).replace(/[^\d+]/g, "");
  const configRaw = (r.config && typeof r.config === "object") ? r.config as Record<string, unknown> : {};
  const config: Record<string, string> = {};
  for (const k of ["condition","age","awardTitle","coupons","reasons","clauses","amount","memories","headline","voiceMode"]) {
    const v = clean(configRaw[k], 600); if (v) config[k] = v;
  }
  return { ok: true, value: { templateSlug, locale, senderName, recipientName, relationship, message, theme, music,
    photoDataUrl: photoDataUrl || undefined, voiceDataUrl: voiceDataUrl || undefined,
    unlockAt: unlockAt || undefined, expiryDays, creatorEmail: creatorEmail || undefined,
    creatorMobile: creatorMobile || undefined, config } };
}

export const SUGGESTIONS: Record<string, { bn: string[]; en: string[] }> = {
  sorry: { bn:["ভুলটা আমারই ছিল। রাগটা রেখো না, হাসিটা ফেরত দাও।","সরি বলতে দেরি হয়ে গেছে, কিন্তু মন থেকে বলছি।"], en:["It was my fault. Keep the smile, drop the anger.","Sorry came late, but it comes from the heart."] },
  birthday: { bn:["জন্মদিনে শুধু কেক না, সারাবছর হাসি চাই তোমার।","আরেকটা বছর, আরেকটু বেশি প্রিয় তুমি।"], en:["Not just cake today, I want your smile all year.","Another year, somehow even dearer."] },
  love: { bn:["তুমি থাকলেই সাধারণ দিনটাও উৎসব লাগে।","কথা কম, কিন্তু তুমি আমার সবচেয়ে প্রিয় অভ্যাস।"], en:["With you, an ordinary day feels like a festival.","Few words, but you are my favourite habit."] },
  family: { bn:["তোমার দোয়াই আমার সবচেয়ে বড় শক্তি।","ধন্যবাদ বলা কম হয়ে যায়, তবু ধন্যবাদ।"], en:["Your blessings are my biggest strength.","Thank you feels small, but thank you."] },
  friendship: { bn:["বন্ধু মানে বিপদে প্রথম কল, আনন্দে প্রথম হাসি।","তুই আছিস বলেই জীবনটা এত মজার।"], en:["A friend is the first call in trouble, first laugh in joy.","Life is funnier because you are in it."] },
  celebration: { bn:["এই জয়টা তোমার, গর্বটা আমাদের সবার।","পরিশ্রমের ফল এমনই মিষ্টি হোক প্রতিবার।"], en:["This win is yours, the pride is ours.","May hard work taste this sweet every time."] },
  default: { bn:["ছোট্ট উপহার, কিন্তু মনটা পুরোটাই আছে এতে।","তোমার হাসির জন্যই এই ছোট্ট চমক।"], en:["A little gift, with my whole heart inside.","This little surprise exists for your smile."] },
};
export function suggestionsFor(occasion: string, locale: Locale): string[] {
  return (SUGGESTIONS[occasion] ?? SUGGESTIONS.default)[locale];
}
export function templateBySlug(slug: string) { return TEMPLATES.find(t => t.slug === slug); }
