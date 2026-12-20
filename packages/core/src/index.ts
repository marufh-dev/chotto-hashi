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
  { slug:"man-bhangano", occasion:"sorry", hue:350, motif:"heart", interaction:"runaway-no", reply:true, fields:["reason","conditions","noLabels"],
    bn:{name:"মান ভাঙানো",tagline:"রাগ ভাঙবে, শর্তসহ",demo:"শেষ ফুচকাটা খেয়ে ফেলেছি, মাফ করবে?"}, en:{name:"Forgive Me",tagline:"Melt the anger, with conditions",demo:"I ate the last fuchka. Forgive me?"} },
  { slug:"birthday-countdown", occasion:"birthday", hue:38, motif:"cake", interaction:"countdown", reply:true, fields:["countdownAt","age","candles"],
    bn:{name:"জন্মদিন কাউন্টডাউন",tagline:"মাঝরাতের সারপ্রাইজ",demo:"আর মাত্র কয়েক সেকেন্ড, তারপর কেক! "}, en:{name:"Birthday Countdown",tagline:"A midnight surprise",demo:"Seconds to go, then cake!"} },
  { slug:"best-person-award", occasion:"family", hue:46, motif:"trophy", interaction:"spotlight", reply:true, fields:["awardVariant","awardTitle","citation"],
    bn:{name:"সেরা মানুষ অ্যাওয়ার্ড",tagline:"মা, বাবা, শিক্ষক বা প্রিয়জন",demo:"বছরের সেরা মানুষের নাম ঘোষণা হচ্ছে"}, en:{name:"Best Person Award",tagline:"For parent, teacher or favourite human",demo:"Announcing the best person of the year"} },
  { slug:"open-when-letter", occasion:"love", hue:262, motif:"envelope", interaction:"sealed-letter", reply:true, fields:["openWhen","letterTitle"],
    bn:{name:"খোলার চিঠি",tagline:"সিল করা খাম, মনের কথা",demo:"মন খারাপ হলে এই খামটা খুলো"}, en:{name:"Open-When Letter",tagline:"A sealed envelope of feelings",demo:"Open this when you miss me"} },
  { slug:"promise-coupons", occasion:"love", hue:168, motif:"ticket", interaction:"coupons", reply:true, fields:["coupons","couponExpiry"],
    bn:{name:"প্রমিজ কুপন",tagline:"ছিঁড়ে নাও, কথা রাখব",demo:"এক প্লেট ফুচকা, যখন চাইবে"}, en:{name:"Promise Coupons",tagline:"Tear one off, I will keep my word",demo:"One plate of fuchka, whenever you ask"} },
  { slug:"scratch-surprise", occasion:"celebration", hue:190, motif:"sparkle", interaction:"scratch", reply:true, fields:["scratchHidden","scratchHint","prizeLabel"],
    bn:{name:"স্ক্র্যাচ সারপ্রাইজ",tagline:"ঘষলেই চমক",demo:"এখানে ঘষো, লুকানো কথা আছে"}, en:{name:"Scratch Surprise",tagline:"Scratch to reveal",demo:"Scratch here, something is hidden"} },
  { slug:"funny-certificate", occasion:"friendship", hue:96, motif:"seal", interaction:"certificate", reply:false, fields:["certTitle","roastLine","grade"],
    bn:{name:"মজার সনদ",tagline:"বন্ধুকে রোস্ট, সিলসহ",demo:"জাতীয় ঘুম চ্যাম্পিয়ন"}, en:{name:"Funny Certificate",tagline:"Roast a friend, with a seal",demo:"National Sleep Champion"} },
  { slug:"jar-of-reasons", occasion:"friendship", hue:20, motif:"jar", interaction:"jar", reply:true, fields:["reasons"],
    bn:{name:"কারণের জার",tagline:"একটা একটা করে নোট",demo:"তুমি হাসলে দিনটা ভালো যায়"}, en:{name:"Jar of Reasons",tagline:"Notes, one tap at a time",demo:"Your laugh fixes my day"} },
  { slug:"love-contract", occasion:"love", hue:330, motif:"contract", interaction:"contract", reply:true, fields:["clauses","punishment"],
    bn:{name:"ভালোবাসার চুক্তি",tagline:"সিন করে রিপ্লাই না দিলে শাস্তি",demo:"ধারা ১: রাগ হলে আগে খেয়ে নেবে"}, en:{name:"Love Contract",tagline:"Seen-no-reply is now punishable",demo:"Clause 1: eat first, argue later"} },
  { slug:"will-you-be-mine", occasion:"love", hue:318, motif:"ring", interaction:"choice", reply:true, fields:["question","yesLabel","noLabel"],
    bn:{name:"আমার হবে?",tagline:"হ্যাঁ বলতেই হবে",demo:"সারাজীবন আমার পাশে থাকবে?"}, en:{name:"Will You Be Mine?",tagline:"Yes is the only real option",demo:"Stay beside me, always?"} },
  { slug:"eid-salami", occasion:"eid", hue:152, motif:"moon", interaction:"salami", reply:true, fields:["amount","salamiNote","salamiFrom"],
    bn:{name:"ঈদ সালামি কার্ড",tagline:"খাম খুললেই সালামি",demo:"ঈদ মোবারক, সালামি রেডি"}, en:{name:"Eid Salami Card",tagline:"Open the envelope, get salami",demo:"Eid Mubarak, salami inside"} },
  { slug:"falgun-card", occasion:"falgun", hue:28, motif:"flower", interaction:"bloom", reply:true, fields:["flower","poem"],
    bn:{name:"ফাল্গুন কার্ড",tagline:"বসন্তের ফুল, তোমার নামে",demo:"ফাল্গুন এসেছে, তুমিও এসো"}, en:{name:"Falgun Card",tagline:"Spring flowers in your name",demo:"Spring is here, come closer"} },
  { slug:"our-year-recap", occasion:"celebration", hue:220, motif:"calendar", interaction:"recap", reply:true, fields:["memories","fights","laughs","daysTogether"],
    bn:{name:"আমাদের বছর",tagline:"ঝগড়া, হাসি, আর প্রতিশ্রুতি",demo:"এ বছর ৪৭টা ঝগড়া, একটাও জিতিনি"}, en:{name:"Our Year Recap",tagline:"Fights, laughs and a promise",demo:"47 fights this year, I won none"} },
  { slug:"fortune-teller", occasion:"free", hue:278, motif:"crystal", interaction:"fortune", reply:false, fields:["fortunes","shakePrompt"],
    bn:{name:"ভাগ্য বলো",tagline:"ঝাঁকাও, ভাগ্য শোনো",demo:"আজ তোমার জন্য ভালো খবর আসছে"}, en:{name:"Fortune Teller",tagline:"Shake and hear your fortune",demo:"Good news is coming for you"} },
  { slug:"gift-box", occasion:"birthday", hue:8, motif:"box", interaction:"giftbox", reply:true, fields:["layer1","layer2","layer3"],
    bn:{name:"গিফট বক্স",tagline:"স্তরে স্তরে সারপ্রাইজ",demo:"বক্সটা খুললেই বুঝবে"}, en:{name:"Gift Box Surprise",tagline:"Layers of surprise",demo:"Open the box and see"} },
  { slug:"good-news-card", occasion:"celebration", hue:130, motif:"burst", interaction:"burst", reply:true, fields:["newsCategory","headline","subHeadline"],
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
  // Phase 2 accounts: set when the sender was logged in / recipient claimed.
  senderUserId?: string; recipientUserId?: string;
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
  const theme = "sunrise"; // single default colour system (per-card colour removed 2026-12-20)
  const music = (MUSIC as readonly string[]).includes(clean(r.music, 20)) ? clean(r.music, 20) : "none";
  const relationship = (RELATIONSHIPS as readonly string[]).includes(clean(r.relationship, 30)) ? clean(r.relationship, 30) : "other";
  const locale: Locale = r.locale === "en" ? "en" : "bn";
  // Reject (never truncate) oversized media: a sliced base64 data URL would
  // pass the regex below and store a permanently broken image/voice.
  if (typeof r.photoDataUrl === "string" && r.photoDataUrl.length > 400_000) return { ok: false, error: "bad_photo" };
  const photoDataUrl = clean(r.photoDataUrl, 400_000);
  if (photoDataUrl && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photoDataUrl)) return { ok: false, error: "bad_photo" };
  if (typeof r.voiceDataUrl === "string" && r.voiceDataUrl.length > 600_000) return { ok: false, error: "bad_voice" };
  const voiceDataUrl = clean(r.voiceDataUrl, 600_000);
  if (voiceDataUrl && !/^data:audio\/(webm|mp4|mpeg|ogg);base64,[A-Za-z0-9+/=]+$/.test(voiceDataUrl)) return { ok: false, error: "bad_voice" };
  // Normalize unlock to an absolute instant. A bare datetime-local string
  // ("2026-12-20T13:00") has no timezone: the old code stored it raw and the
  // UTC server parsed it as UTC, unlocking 6h late in Dhaka. Treat bare
  // values as Asia/Dhaka wall time; offset/Z values parse as given.
  let unlockAt = clean(r.unlockAt, 40);
  if (unlockAt) {
    const bare = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(unlockAt);
    const ms = Date.parse(bare ? `${unlockAt.length === 16 ? unlockAt + ":00" : unlockAt}+06:00` : unlockAt);
    if (Number.isNaN(ms)) return { ok: false, error: "bad_unlock" };
    unlockAt = new Date(ms).toISOString();
  }
  const expiryDays = [7, 30, 90, 365].includes(Number(r.expiryDays)) ? Number(r.expiryDays) : 365;
  const creatorEmail = clean(r.creatorEmail, 120);
  if (creatorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(creatorEmail)) return { ok: false, error: "bad_email" };
  const creatorMobile = clean(r.creatorMobile, 20).replace(/[^\d+]/g, "");
  const configRaw = (r.config && typeof r.config === "object") ? r.config as Record<string, unknown> : {};
  const config: Record<string, string> = {};
  for (const k of CONFIG_KEYS) {
    const v = clean(configRaw[k], k === "ttsText" ? 1200 : 600); if (v) config[k] = v;
  }
  if (config.ttsLocale && config.ttsLocale !== "bn" && config.ttsLocale !== "en") delete config.ttsLocale;
  if (config.unlockTz) { try { new Intl.DateTimeFormat("en", { timeZone: config.unlockTz }); } catch { delete config.unlockTz; } }
  if (config.countdownAt && Number.isNaN(Date.parse(config.countdownAt))) delete config.countdownAt;
  for (const f of TEMPLATE_FIELDS[templateSlug] ?? []) {
    if (f.kind === "select" && config[f.key] && !f.options?.some(o => o.value === config[f.key])) delete config[f.key];
  }
  return { ok: true, value: { templateSlug, locale, senderName, recipientName, relationship, message, theme, music,
    photoDataUrl: photoDataUrl || undefined, voiceDataUrl: voiceDataUrl || undefined,
    unlockAt: unlockAt || undefined, expiryDays, creatorEmail: creatorEmail || undefined,
    creatorMobile: creatorMobile || undefined, config } };
}

/* ---------- Template-specific builder fields ----------
   Every template has its OWN fields, defaults and validation, stored in
   gift.config (string values only, each <= 600 chars). Lists are
   newline-joined; pair lists are "title :: note" per line. Recipient
   parses defensively (parseList/parsePairs) so old gifts still render. */
export const CONFIG_KEYS = [
  "voiceMode", "ttsText", "ttsLocale", "unlockTz",
  // legacy keys (old gifts) — kept so they keep rendering
  "condition", "awardTitle",
  // man-bhangano
  "reason", "conditions", "noLabels",
  // birthday-countdown
  "countdownAt", "age", "candles",
  // best-person-award
  "awardVariant", "citation",
  // open-when-letter
  "openWhen", "letterTitle",
  // promise-coupons
  "coupons", "couponExpiry",
  // scratch-surprise
  "scratchHidden", "scratchHint", "prizeLabel",
  // funny-certificate
  "certTitle", "roastLine", "grade",
  // jar-of-reasons
  "reasons",
  // love-contract
  "clauses", "punishment",
  // will-you-be-mine
  "question", "yesLabel", "noLabel",
  // eid-salami
  "amount", "salamiNote", "salamiFrom",
  // falgun-card
  "flower", "poem",
  // our-year-recap
  "memories", "fights", "laughs", "daysTogether",
  // fortune-teller
  "fortunes", "shakePrompt",
  // gift-box
  "layer1", "layer2", "layer3",
  // good-news-card
  "newsCategory", "headline", "subHeadline",
] as const;

export type TemplateFieldKind = "text" | "textarea" | "number" | "select" | "list" | "pairs" | "datetime";
export interface TemplateFieldDef {
  key: string; kind: TemplateFieldKind;
  bn: { label: string; ph?: string; hint?: string };
  en: { label: string; ph?: string; hint?: string };
  /** Default value per locale; lists newline-joined, pairs "title :: note". */
  def?: { bn: string; en: string };
  options?: { value: string; bn: string; en: string }[];
  /** number: value range. list/pairs: item count range. */
  min?: number; max?: number;
  /** list/pairs: max chars per item (per side for pairs). */
  itemMax?: number;
  pairLabels?: { bn: [string, string]; en: [string, string] };
  suffix?: string;
}

export const TEMPLATE_FIELDS: Record<string, TemplateFieldDef[]> = {
  "man-bhangano": [
    { key: "reason", kind: "textarea",
      bn: { label: "কী ভুল করেছ, সেটা বলো", ph: "শেষ ফুচকাটা আমি খেয়ে ফেলেছি", hint: "এটাই ও প্রথমে পড়বে, সত্যিটা লেখো" },
      en: { label: "What did you do wrong?", ph: "I ate the last fuchka", hint: "This is the first thing they read" },
      def: { bn: "শেষ ফুচকাটা আমি খেয়ে ফেলেছি", en: "I ate the last fuchka" } },
    { key: "conditions", kind: "list", min: 2, max: 5, itemMax: 70,
      bn: { label: "মাফের শর্তের অপশন", ph: "দুই প্লেট ফুচকা খাওয়াতে হবে", hint: "মাফ করলে ও এখান থেকে একটা শর্ত বেছে নেবে" },
      en: { label: "Condition options", ph: "Treat me to two plates of fuchka", hint: "After forgiving, they pick one of these" },
      def: { bn: "দুই প্লেট ফুচকা খাওয়াতে হবে\nসিনেমা দেখাতে হবে\nএক সপ্তাহ রাগ করা যাবে না",
             en: "Treat me to two plates of fuchka\nTake me to a movie\nNo anger for a week" } },
    { key: "noLabels", kind: "list", min: 1, max: 6, itemMax: 32,
      bn: { label: "“না” বাটনের লেখা, ধাপে ধাপে", ph: "না", hint: "না চাপতে গেলেই বাটন পালাবে আর লেখা বদলাবে" },
      en: { label: "“No” button labels, escalating", ph: "No", hint: "The button runs away and its label changes" },
      def: { bn: "না\nএকদম না\nভেবে দেখি\nধরতে পারবে না\nআচ্ছা, মাফ করলাম",
             en: "No\nAbsolutely not\nLet me think\nYou cannot catch me\nFine, forgiven" } },
  ],
  "birthday-countdown": [
    { key: "countdownAt", kind: "datetime",
      bn: { label: "কেকের কাউন্টডাউন — কেক কাটার মুহূর্ত (উপহারের ভেতরে)", hint: "এটা লিংক আনলক নয়, উপহার খোলার পর কেকের দৃশ্যের কাউন্টডাউন। খালি রাখলে ৫ থেকে গুনে কেক আসবে; সময় দিলে ওই মুহূর্ত পর্যন্ত কাউন্টডাউন চলবে" },
      en: { label: "Cake countdown moment (inside the gift)", hint: "Not the link unlock — this is the cake scene countdown after opening. Leave empty for a quick 5-count; set a time for a live countdown" } },
    { key: "age", kind: "number", min: 1, max: 120,
      bn: { label: "কত বছর পূর্ণ হচ্ছে", ph: "21" }, en: { label: "Age they are turning", ph: "21" },
      def: { bn: "21", en: "21" } },
    { key: "candles", kind: "number", min: 1, max: 12,
      bn: { label: "কেকে মোমবাতি কয়টা", ph: "5", hint: "ও ট্যাপ করে একটা একটা নেভাবে" },
      en: { label: "Candles on the cake", ph: "5", hint: "They tap each candle to blow it out" },
      def: { bn: "5", en: "5" } },
  ],
  "best-person-award": [
    { key: "awardVariant", kind: "select",
      bn: { label: "অ্যাওয়ার্ডটা কার জন্য" }, en: { label: "Who is this award for?" },
      options: [
        { value: "mother", bn: "মা", en: "Mother" }, { value: "father", bn: "বাবা", en: "Father" },
        { value: "teacher", bn: "শিক্ষক", en: "Teacher" }, { value: "friend", bn: "প্রিয় বন্ধু", en: "Best friend" },
      ],
      def: { bn: "mother", en: "mother" } },
    { key: "awardTitle", kind: "text",
      bn: { label: "অ্যাওয়ার্ডের নাম", ph: "বছরের সেরা মানুষ" }, en: { label: "Award title", ph: "Best Person of the Year" },
      def: { bn: "বছরের সেরা মানুষ", en: "Best Person of the Year" } },
    { key: "citation", kind: "textarea",
      bn: { label: "কেন এই অ্যাওয়ার্ড (সাইটেশন)", ph: "নিঃস্বার্থ ভালোবাসা আর প্রতিদিনের যত্নের জন্য" },
      en: { label: "Citation — why this award", ph: "For selfless love and everyday care" },
      def: { bn: "নিঃস্বার্থ ভালোবাসা আর প্রতিদিনের যত্নের জন্য", en: "For selfless love and everyday care" } },
  ],
  "open-when-letter": [
    { key: "openWhen", kind: "text",
      bn: { label: "খামের গায়ে লেখা থাকবে", ph: "মন খারাপ হলে খুলো", hint: "যেমন: মন খারাপ হলে, আমাকে মনে পড়লে, রাগ হলে" },
      en: { label: "Written on the envelope", ph: "Open when you feel low", hint: "e.g. when you miss me, when you are angry" },
      def: { bn: "মন খারাপ হলে খুলো", en: "Open when you feel low" } },
    { key: "letterTitle", kind: "text",
      bn: { label: "চিঠির শিরোনাম", ph: "তোমার জন্য একটা চিঠি" }, en: { label: "Letter title", ph: "A letter for you" },
      def: { bn: "তোমার জন্য একটা চিঠি", en: "A letter for you" } },
  ],
  "promise-coupons": [
    { key: "coupons", kind: "pairs", min: 1, max: 6, itemMax: 60,
      bn: { label: "প্রমিজ কুপনগুলো", hint: "ও একটা একটা ছিঁড়ে নেবে, তুমি কথা রাখবে" },
      en: { label: "Your promise coupons", hint: "They tear one off, you keep your word" },
      pairLabels: { bn: ["কুপনের নাম", "ছোট্ট নোট"], en: ["Coupon title", "Little note"] },
      def: { bn: "এক প্লেট ফুচকা :: যখন চাইবে\nরিকশা ট্যুর :: বিকেলের হাওয়ায়\nআগে সরি বলব :: ঝগড়া হলেই",
             en: "One plate of fuchka :: whenever you ask\nRickshaw tour :: in the evening breeze\nI say sorry first :: after any fight" } },
    { key: "couponExpiry", kind: "text",
      bn: { label: "মেয়াদের নোট", ph: "মেয়াদ: সারাজীবন" }, en: { label: "Expiry note", ph: "Valid: forever" },
      def: { bn: "মেয়াদ: সারাজীবন, কোনো শর্ত নেই", en: "Valid forever, no conditions" } },
  ],
  "scratch-surprise": [
    { key: "scratchHidden", kind: "textarea",
      bn: { label: "ঘষলে যা দেখা যাবে", ph: "তুমি আমার প্রিয় মানুষ", hint: "এটাই লুকানো থাকবে, ঘষলেই বের হবে" },
      en: { label: "Hidden text under the scratch", ph: "You are my favourite person", hint: "Hidden until they scratch it off" },
      def: { bn: "তুমি আমার প্রিয় মানুষ", en: "You are my favourite person" } },
    { key: "scratchHint", kind: "text",
      bn: { label: "ঘষার জায়গায় লেখা", ph: "এখানে ঘষো" }, en: { label: "Text on the scratch area", ph: "Scratch here" },
      def: { bn: "এখানে ঘষো", en: "Scratch here" } },
    { key: "prizeLabel", kind: "text",
      bn: { label: "পুরস্কারের লেবেল", ph: "বড় পুরস্কার: একটা হাসি" }, en: { label: "Prize label", ph: "Grand prize: one smile" },
      def: { bn: "বড় পুরস্কার: একটা হাসি", en: "Grand prize: one smile" } },
  ],
  "funny-certificate": [
    { key: "certTitle", kind: "text",
      bn: { label: "সনদের শিরোনাম", ph: "জাতীয় ঘুম চ্যাম্পিয়ন" }, en: { label: "Certificate title", ph: "National Sleep Champion" },
      def: { bn: "জাতীয় ঘুম চ্যাম্পিয়ন", en: "National Sleep Champion" } },
    { key: "roastLine", kind: "textarea",
      bn: { label: "কীসের জন্য এই সনদ (রোস্ট লাইন)", ph: "অ্যালার্মকে হার মানিয়ে টানা ১২ ঘণ্টা ঘুমের জন্য" },
      en: { label: "Achievement / roast line", ph: "For sleeping 12 hours straight, defeating every alarm" },
      def: { bn: "অ্যালার্মকে হার মানিয়ে টানা ১২ ঘণ্টা ঘুমের জন্য", en: "For sleeping 12 hours straight, defeating every alarm" } },
    { key: "grade", kind: "select",
      bn: { label: "গ্রেড / র‍্যাংক" }, en: { label: "Grade / rank" },
      options: [
        { value: "a-plus", bn: "A+ গ্রেড", en: "Grade A+" }, { value: "first", bn: "১ম স্থান", en: "1st place" },
        { value: "legend", bn: "কিংবদন্তি", en: "Legend" }, { value: "pro", bn: "প্রো লেভেল", en: "Pro level" },
      ],
      def: { bn: "a-plus", en: "a-plus" } },
  ],
  "jar-of-reasons": [
    { key: "reasons", kind: "list", min: 3, max: 8, itemMax: 80,
      bn: { label: "জারের নোটগুলো (কমপক্ষে ৩টা)", ph: "তুমি হাসলে দিনটা ভালো যায়", hint: "ও ট্যাপ করে একটা একটা নোট তুলবে" },
      en: { label: "Notes in the jar (at least 3)", ph: "Your laugh fixes my day", hint: "They tap to pull notes out one by one" },
      def: { bn: "তুমি হাসলে দিনটা ভালো যায়\nতোমার যত্নটা সবচেয়ে বড় উপহার\nতুমি আছো বলেই সব সহজ লাগে",
             en: "Your laugh fixes my day\nYour care is the biggest gift\nEverything feels easier with you around" } },
  ],
  "love-contract": [
    { key: "clauses", kind: "list", min: 2, max: 6, itemMax: 90,
      bn: { label: "চুক্তির ধারা", ph: "সিন করে রিপ্লাই দিতে হবে", hint: "ও প্রতিটা ধারায় টিক দিয়ে তারপর মেনে নেবে" },
      en: { label: "Contract clauses", ph: "Seen means reply", hint: "They tick each clause, then accept" },
      def: { bn: "সিন করে রিপ্লাই দিতে হবে\nরাগ হলে আগে খেয়ে নিতে হবে\nঝগড়া হলেও গুড নাইট বলতে হবে",
             en: "Seen means reply, always\nEat first, argue later\nGood night even after a fight" } },
    { key: "punishment", kind: "text",
      bn: { label: "ধারা ভাঙলে শাস্তি", ph: "শাস্তি: ফুচকা খাওয়াতে হবে" },
      en: { label: "Punishment for breaking a clause", ph: "Punishment: fuchka treat" },
      def: { bn: "শাস্তি: ফুচকা খাওয়াতে হবে", en: "Punishment: a fuchka treat" } },
  ],
  "will-you-be-mine": [
    { key: "question", kind: "textarea",
      bn: { label: "প্রশ্নটা", ph: "সারাজীবন আমার পাশে থাকবে?" }, en: { label: "The question", ph: "Stay beside me, always?" },
      def: { bn: "সারাজীবন আমার পাশে থাকবে?", en: "Stay beside me, always?" } },
    { key: "yesLabel", kind: "text",
      bn: { label: "হ্যাঁ বাটনের লেখা", ph: "হ্যাঁ" }, en: { label: "Yes button label", ph: "Yes" },
      def: { bn: "হ্যাঁ", en: "Yes" } },
    { key: "noLabel", kind: "text",
      bn: { label: "না বাটনের লেখা", ph: "না", hint: "না বাটনটা পালাবে, ধরতে পারবে না" },
      en: { label: "No button label", ph: "No", hint: "The No button runs away, uncatchable" },
      def: { bn: "না", en: "No" } },
  ],
  "eid-salami": [
    { key: "amount", kind: "number", min: 1, max: 100000, suffix: "৳",
      bn: { label: "সালামির পরিমাণ", ph: "500" }, en: { label: "Salami amount", ph: "500" },
      def: { bn: "500", en: "500" } },
    { key: "salamiNote", kind: "textarea",
      bn: { label: "খামের ভেতরের নোট", ph: "ঈদ মোবারক! সালামিটা মিষ্টি খাওয়ার জন্য" },
      en: { label: "Note inside the envelope", ph: "Eid Mubarak! This salami is for something sweet" },
      def: { bn: "ঈদ মোবারক! সালামিটা মিষ্টি খাওয়ার জন্য", en: "Eid Mubarak! This salami is for something sweet" } },
    { key: "salamiFrom", kind: "select",
      bn: { label: "কার পক্ষ থেকে সালামি" }, en: { label: "Salami from whom" },
      options: [
        { value: "father", bn: "বাবা", en: "Father" }, { value: "mother", bn: "মা", en: "Mother" },
        { value: "elder", bn: "বড় ভাই/বোন", en: "Elder sibling" }, { value: "uncle", bn: "চাচা/মামা", en: "Uncle" },
        { value: "aunt", bn: "খালা/ফুপু", en: "Aunt" }, { value: "friend", bn: "বন্ধু", en: "Friend" },
      ],
      def: { bn: "elder", en: "elder" } },
  ],
  "falgun-card": [
    { key: "flower", kind: "select",
      bn: { label: "কোন ফুল ফুটবে" }, en: { label: "Which flower blooms" },
      options: [
        { value: "shimul", bn: "শিমুল", en: "Shimul" }, { value: "palash", bn: "পলাশ", en: "Palash" },
        { value: "ganda", bn: "গাঁদা", en: "Marigold" }, { value: "beli", bn: "বেলি", en: "Beli" },
      ],
      def: { bn: "shimul", en: "shimul" } },
    { key: "poem", kind: "textarea",
      bn: { label: "কবিতার লাইন", ph: "ফাল্গুনের হাওয়ায় তোমার নাম" },
      en: { label: "Poem line", ph: "Your name rides the spring breeze" },
      def: { bn: "ফাল্গুনের হাওয়ায় তোমার নাম, শিমুল ফুলে রাঙা সকাল।", en: "Your name rides the spring breeze, mornings blush with shimul." } },
  ],
  "our-year-recap": [
    { key: "memories", kind: "pairs", min: 2, max: 8, itemMax: 80,
      bn: { label: "বছরের স্মৃতির টাইমলাইন", hint: "মাস আর সেই মাসের স্মৃতি, একটা একটা করে আসবে" },
      en: { label: "Memory timeline", hint: "Month plus that month's memory, revealed one by one" },
      pairLabels: { bn: ["মাস", "স্মৃতি"], en: ["Month", "Memory"] },
      def: { bn: "জানুয়ারি :: প্রথম দেখা\nবর্ষা :: বৃষ্টিতে ভিজে চা\nডিসেম্বর :: হাসির রাত",
             en: "January :: The first meeting\nMonsoon :: Tea in the rain\nDecember :: A night of laughter" } },
    { key: "fights", kind: "number", min: 0, max: 99999,
      bn: { label: "ঝগড়া কয়টা", ph: "47" }, en: { label: "Fights this year", ph: "47" },
      def: { bn: "47", en: "47" } },
    { key: "laughs", kind: "number", min: 0, max: 99999,
      bn: { label: "হাসি কয়টা", ph: "365" }, en: { label: "Laughs this year", ph: "365" },
      def: { bn: "365", en: "365" } },
    { key: "daysTogether", kind: "number", min: 0, max: 99999,
      bn: { label: "একসাথে দিন কয়টা", ph: "365" }, en: { label: "Days together", ph: "365" },
      def: { bn: "365", en: "365" } },
  ],
  "fortune-teller": [
    { key: "fortunes", kind: "list", min: 2, max: 8, itemMax: 90,
      bn: { label: "ভাগ্যের কথাগুলো", ph: "আজ তোমার জন্য ভালো খবর আসছে", hint: "ঝাঁকালেই এখান থেকে একটা করে আসবে" },
      en: { label: "The fortunes", ph: "Good news is coming for you today", hint: "Each shake reveals one of these" },
      def: { bn: "আজ তোমার জন্য ভালো খবর আসছে\nপুরনো বন্ধু হঠাৎ খোঁজ নেবে\nছোট্ট একটা ঝুঁকি বড় হাসি আনবে\nআজ রিকশা ভাড়া কম লাগবে, মন ভালো থাকবে",
             en: "Good news is coming for you today\nAn old friend will suddenly check in\nA small risk brings a big smile\nToday feels lighter than yesterday" } },
    { key: "shakePrompt", kind: "text",
      bn: { label: "ঝাঁকানোর ডাক", ph: "ঝাঁকাও, ভাগ্য শোনো" }, en: { label: "Shake prompt", ph: "Shake and hear your fortune" },
      def: { bn: "ঝাঁকাও, ভাগ্য শোনো", en: "Shake and hear your fortune" } },
  ],
  "gift-box": [
    { key: "layer1", kind: "text",
      bn: { label: "প্রথম স্তরে যা আছে", ph: "একটা হাসি" }, en: { label: "Inside the first layer", ph: "One smile" },
      def: { bn: "প্রথম স্তর: একটা হাসি", en: "Layer one: one smile" } },
    { key: "layer2", kind: "text",
      bn: { label: "দ্বিতীয় স্তরে যা আছে", ph: "একটা প্রতিশ্রুতি" }, en: { label: "Inside the second layer", ph: "One promise" },
      def: { bn: "দ্বিতীয় স্তর: একটা প্রতিশ্রুতি", en: "Layer two: one promise" } },
    { key: "layer3", kind: "text",
      bn: { label: "শেষ স্তরে যা আছে", ph: "তুমিই উপহার" }, en: { label: "Inside the last layer", ph: "You are the gift" },
      def: { bn: "শেষ স্তর: তুমিই উপহার", en: "Last layer: you are the gift" } },
  ],
  "good-news-card": [
    { key: "newsCategory", kind: "select",
      bn: { label: "খবরের ধরন" }, en: { label: "News category" },
      options: [
        { value: "result", bn: "রেজাল্ট", en: "Result" }, { value: "job", bn: "চাকরি", en: "Job" },
        { value: "other", bn: "অন্য বড় খবর", en: "Other big news" },
      ],
      def: { bn: "result", en: "result" } },
    { key: "headline", kind: "text",
      bn: { label: "বড় খবরটা", ph: "পাস করেছি!" }, en: { label: "The headline", ph: "I passed!" },
      def: { bn: "পাস করেছি!", en: "I passed!" } },
    { key: "subHeadline", kind: "text",
      bn: { label: "নিচের ছোট লাইন", ph: "প্রথমে তোমাকেই বললাম" }, en: { label: "Sub-headline", ph: "You hear it first" },
      def: { bn: "প্রথমে তোমাকেই বললাম", en: "You hear it first" } },
  ],
};

/** Default config for a template, so builder preview and recipient agree. */
export function defaultConfig(slug: string, locale: Locale): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of TEMPLATE_FIELDS[slug] ?? []) if (f.def) out[f.key] = f.def[locale];
  return out;
}
/** Defensive list parse: newline-joined, empties dropped, capped. */
export function parseList(v: string | undefined, fallback: string[] = [], max = 8): string[] {
  const items = (v ?? "").split("\n").map(s => s.trim()).filter(Boolean).slice(0, max);
  return items.length ? items : fallback;
}
/** Defensive pair parse: "title :: note" per line; plain lines become title-only (old gifts). */
export function parsePairs(v: string | undefined, fallback: [string, string][] = [], max = 8): { title: string; note: string }[] {
  const items = (v ?? "").split("\n").map(s => s.trim()).filter(Boolean).slice(0, max).map(line => {
    const i = line.indexOf("::");
    return i >= 0
      ? { title: line.slice(0, i).trim(), note: line.slice(i + 2).trim() }
      : { title: line, note: "" };
  }).filter(p => p.title || p.note);
  return items.length ? items : fallback.map(([title, note]) => ({ title, note }));
}
/** Option label for a select value, raw value if unknown (old gifts). */
export function optionLabel(slug: string, key: string, value: string | undefined, locale: Locale): string {
  const f = (TEMPLATE_FIELDS[slug] ?? []).find(x => x.key === key);
  return f?.options?.find(o => o.value === value)?.[locale] ?? value ?? "";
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
