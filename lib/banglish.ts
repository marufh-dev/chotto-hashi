// Banglish (Roman Bangla) detection + transliteration to Bangla script for TTS.
//
// Why: many senders write "tumi amar jonno onek special" instead of Bangla
// script. A Bangla TTS voice reading Latin letters mangles it, and an English
// voice mangles it differently. So we detect Banglish, convert it to Bangla
// script (dictionary first for common words, phonetic rules as fallback),
// let the sender preview/edit the converted text in the builder, store it as
// config.ttsText, and read that aloud. Pure English stays English, pure
// Bangla script is untouched, mixed text is split into per-language segments.

export type TextKind = "bangla" | "banglish" | "english" | "mixed" | "empty";
export interface TtsSegment { text: string; locale: "bn" | "en" }
export interface TtsPlan {
  kind: TextKind;
  /** Text to store as config.ttsText (converted where Banglish). */
  ttsText: string;
  /** Primary TTS locale for the stored text. */
  locale: "bn" | "en";
  /** Ordered segments to speak (mixed text speaks each part in its voice). */
  segments: TtsSegment[];
  changed: boolean;
}

const BN_RE = /[\u0980-\u09FF]/;
const WORD_RE = /[A-Za-z][A-Za-z']*/g;

/* Distinctive Banglish words (not ordinary English). */
const MARKERS = new Set((
  "tumi ami tui apni tomar amar tomake amake tomader amader tader kader jader " +
  "jonno onek khub bhalo valo kharap rag kore koro kori korbe korbo theko thako thakbe achi acho ache chilam chilo hobe hoyeche " +
  "na nai nei keno kemon kothay kokhon ki ke kara jodi tahole kintu ar ebong othocho " +
  "shuvo jonmodin bondhu bhalobasha valobasha bhalobashi miss kori " +
  "ajke kalke ekhon tokhon shob sob shobai keu kichu kisu ekta ekjon manush meye chele " +
  "basa bari bashay jabo ashbo asho jao dao nao bolo shuno dekho cholo " +
  "dhonnobad obosshoi nischoi hoyto ekdom shudhu sudhu abar kokhono " +
  "maa baba bhai bon apu dada dadi nana nani khala fupu mama chacha " +
  "eid mubarak salami fuchka cha adda ghum khawa khaiso khaisi " +
  "sundor shundor misti hashi kanna mon pran jibon shopno asha " +
  "choto boro notun purano prothom shesh sesh shuru " +
  "parbo parbe pari chai chao chay lagbe dorkar " +
  "mone pore bhalo lage kharap lage bhoy voy " +
  "janina janen jano jani bujhi bujhso " +
  "allah inshallah mashallah alhamdulillah dua " +
  "kobe hobe kotha golpo chithi upohar surprise na " +
  "dekha hobe bhalo theko sustho thako nijer jotno nio"
).split(/\s+/));

/* Ordinary English words — used to tell pure English from Banglish/mixed. */
const ENGLISH = new Set((
  "the a an and or but if then so because you your yours i me my we our he she they them his her " +
  "is are was were be been have has had do does did will would can could should " +
  "happy birthday love sorry please thank thanks miss special dear friend friends " +
  "wish wishes wishing day today tomorrow always forever never really very much " +
  "good great best beautiful wonderful amazing sweet little big new " +
  "congratulations good luck take care stay safe get well soon " +
  "this that these those with without for from into about over under " +
  "one two three first last every each all any some no not yes " +
  "make makes made send sending gift surprise party cake"
).split(/\s+/));

/* English loanwords inside Banglish read better in Bangla script. */
const LOAN: Record<string, string> = {
  special: "স্পেশাল", please: "প্লিজ", miss: "মিস", sorry: "সরি", love: "লাভ",
  happy: "হ্যাপি", birthday: "বার্থডে", surprise: "সারপ্রাইজ", friend: "ফ্রেন্ড",
  best: "বেস্ট", cute: "কিউট", sweet: "সুইট", dear: "ডিয়ার", thanks: "থ্যাংকস",
  thank: "থ্যাংক", you: "ইউ", ok: "ওকে", okay: "ওকে", wow: "ওয়াও",
};

/* Dictionary: common Banglish spellings (variants included) -> Bangla. */
const DICT: Record<string, string> = {
  ami: "আমি", tumi: "তুমি", tui: "তুই", apni: "আপনি", se: "সে", she: "সে", tara: "তারা",
  amar: "আমার", tomar: "তোমার", tomake: "তোমাকে", amake: "আমাকে", amader: "আমাদের",
  tomader: "তোমাদের", tader: "তাদের", kader: "কাদের", jader: "যাদের", jar: "যার", kar: "কার",
  nijer: "নিজের", nije: "নিজে", sobai: "সবাই", shobai: "সবাই", keu: "কেউ", kichu: "কিছু", kisu: "কিছু",
  jonno: "জন্য", jonne: "জন্য", onek: "অনেক", khub: "খুব", bhalo: "ভালো", valo: "ভালো",
  kharap: "খারাপ", rag: "রাগ", kore: "করে", koro: "করো", kori: "করি", korbe: "করবে",
  korbo: "করব", korcho: "করছো", korso: "করছো", korecho: "করেছ", korechi: "করেছি",
  theko: "থেকো", thako: "থাকো", thakbe: "থাকবে", thakbo: "থাকব", thaki: "থাকি",
  achi: "আছি", acho: "আছো", ache: "আছে", achen: "আছেন", chilam: "ছিলাম", chilo: "ছিল",
  hobe: "হবে", hoyeche: "হয়েছে", hoyese: "হয়েছে", hoy: "হয়", hoise: "হইছে", holo: "হলো",
  na: "না", nai: "নাই", nei: "নেই", keno: "কেন", kemon: "কেমন", kothay: "কোথায়",
  kokhon: "কখন", ki: "কী", ke: "কে", kara: "কারা", jodi: "যদি", tahole: "তাহলে",
  kintu: "কিন্তু", ar: "আর", ebong: "এবং", o: "ও", othoba: "অথবা", tobe: "তবে",
  shuvo: "শুভ", subho: "শুভ", jonmodin: "জন্মদিন", bondhu: "বন্ধু", bondhura: "বন্ধুরা",
  bhalobasha: "ভালোবাসা", valobasha: "ভালোবাসা", bhalobashi: "ভালোবাসি", valobashi: "ভালোবাসি",
  bhalobase: "ভালোবাসে", priyo: "প্রিয়", priya: "প্রিয়া", jan: "জান", pakhi: "পাখি",
  ajke: "আজকে", aj: "আজ", kalke: "কালকে", kal: "কাল", ekhon: "এখন", tokhon: "তখন",
  shob: "সব", sob: "সব", ekta: "একটা", ekjon: "একজন", manush: "মানুষ", meye: "মেয়ে",
  chele: "ছেলে", basa: "বাসা", basha: "বাসা", bari: "বাড়ি", bashay: "বাসায়", barite: "বাড়িতে",
  jabo: "যাবো", jabe: "যাবে", jao: "যাও", jai: "যাই", ashbo: "আসবো", asbo: "আসবো",
  asho: "আসো", aso: "আসো", ashbe: "আসবে", dao: "দাও", nao: "নাও", bolo: "বলো",
  shuno: "শোনো", suno: "শোনো", dekho: "দেখো", cholo: "চলো", dhonnobad: "ধন্যবাদ",
  obosshoi: "অবশ্যই", nischoi: "নিশ্চয়", hoyto: "হয়তো", ekdom: "একদম", shudhu: "শুধু",
  sudhu: "শুধু", abar: "আবার", kokhono: "কখনো", maa: "মা", ma: "মা", baba: "বাবা",
  bhai: "ভাই", vai: "ভাই", bon: "বোন", apu: "আপু", dada: "দাদা", dadi: "দাদি",
  nana: "নানা", nani: "নানি", khala: "খালা", fupu: "ফুপু", mama: "মামা", chacha: "চাচা",
  eid: "ঈদ", mubarak: "মোবারক", salami: "সালামি", fuchka: "ফুচকা", cha: "চা",
  adda: "আড্ডা", ghum: "ঘুম", khawa: "খাওয়া", khaiso: "খাইছো", khaisi: "খাইছি",
  khabe: "খাবে", khabo: "খাবো", sundor: "সুন্দর", shundor: "সুন্দর", misti: "মিষ্টি",
  hashi: "হাসি", hasi: "হাসি", kanna: "কান্না", mon: "মন", pran: "প্রাণ", jibon: "জীবন",
  shopno: "স্বপ্ন", sopno: "স্বপ্ন", asha: "আশা", choto: "ছোট", chotto: "ছোট্ট",
  boro: "বড়", notun: "নতুন", purano: "পুরানো", prothom: "প্রথম", shesh: "শেষ",
  sesh: "শেষ", shuru: "শুরু", suru: "শুরু", parbo: "পারবো", parbe: "পারবে", pari: "পারি",
  chai: "চাই", chao: "চাও", chay: "চায়", lagbe: "লাগবে", dorkar: "দরকার",
  mone: "মনে", pore: "পড়ে", lage: "লাগে", bhoy: "ভয়", voy: "ভয়",
  janina: "জানিনা", janen: "জানেন", jano: "জানো", jani: "জানি", bujhi: "বুঝি", bujhso: "বুঝছো",
  allah: "আল্লাহ", inshallah: "ইনশাআল্লাহ", mashallah: "মাশাআল্লাহ", alhamdulillah: "আলহামদুলিল্লাহ",
  dua: "দোয়া", kobe: "কবে", kotha: "কথা", golpo: "গল্প", chithi: "চিঠি", upohar: "উপহার",
  dekha: "দেখা", sustho: "সুস্থ", jotno: "যত্ন", nio: "নিও", niye: "নিয়ে", diye: "দিয়ে",
  theke: "থেকে", porjonto: "পর্যন্ত", majhe: "মাঝে", pashe: "পাশে", kache: "কাছে",
  dure: "দূরে", upore: "উপরে", niche: "নিচে", bhitore: "ভিতরে", baire: "বাইরে",
  shokal: "সকাল", sokal: "সকাল", dupur: "দুপুর", bikel: "বিকেল", sondha: "সন্ধ্যা",
  raat: "রাত", rat: "রাত", din: "দিন", bochor: "বছর", mash: "মাস", soptaho: "সপ্তাহ",
  somoy: "সময়", muhurto: "মুহূর্ত", sriti: "স্মৃতি", smriti: "স্মৃতি", chobi: "ছবি",
  gaan: "গান", gan: "গান", kobita: "কবিতা", boi: "বই", school: "স্কুল", college: "কলেজ",
  varsity: "ভার্সিটি", office: "অফিস", kaj: "কাজ", porashona: "পড়াশোনা", exam: "পরীক্ষা",
  result: "রেজাল্ট", pass: "পাস", fail: "ফেল", chakri: "চাকরি", taka: "টাকা",
  khushi: "খুশি", anondo: "আনন্দ", dukkho: "দুঃখ", kosto: "কষ্ট", koshto: "কষ্ট",
  shanti: "শান্তি", santi: "শান্তি", sahos: "সাহস", biswas: "বিশ্বাস", bissas: "বিশ্বাস",
  opekkha: "অপেক্ষা", chesta: "চেষ্টা", iccha: "ইচ্ছা", icche: "ইচ্ছে",
  maf: "মাফ", khoma: "ক্ষমা", bhul: "ভুল", vul: "ভুল", thik: "ঠিক", sotti: "সত্যি",
  mittha: "মিথ্যা", jhogra: "ঝগড়া", man: "মান", obhiman: "অভিমান", oviman: "অভিমান",
  biye: "বিয়ে", biyer: "বিয়ের", songsar: "সংসার", poribar: "পরিবার", attiyo: "আত্মীয়",
  desh: "দেশ", bangladesh: "বাংলাদেশ", dhaka: "ঢাকা", gram: "গ্রাম", sohor: "শহর", shohor: "শহর",
  brishti: "বৃষ্টি", bristi: "বৃষ্টি", megh: "মেঘ", akash: "আকাশ", surjo: "সূর্য",
  chand: "চাঁদ", ful: "ফুল", phool: "ফুল", gach: "গাছ", pata: "পাতা",
  nodi: "নদী", sagor: "সাগর", pahar: "পাহাড়", rasta: "রাস্তা", rickshaw: "রিকশা",
  bela: "বেলা", khon: "ক্ষণ", jibone: "জীবনে", hridoy: "হৃদয়",
  chokh: "চোখ", mukh: "মুখ", haat: "হাত", hat: "হাত", paa: "পা", matha: "মাথা",
  ghumao: "ঘুমাও", ghumiye: "ঘুমিয়ে", utho: "উঠো", bosho: "বসো", daro: "দাঁড়াও",
  kholo: "খোলো", bondho: "বন্ধ", chere: "ছেড়ে", dhore: "ধরে",
  rekho: "রেখো", rakho: "রাখো", pathao: "পাঠাও", pathiyechi: "পাঠিয়েছি", peyechi: "পেয়েছি",
  peyecho: "পেয়েছো", dile: "দিলে", nile: "নিলে", gele: "গেলে", ele: "এলে",
  hok: "হোক", houk: "হোক", thakuk: "থাকুক", asuk: "আসুক", jak: "যাক",
  jeno: "যেন", jate: "যাতে", tai: "তাই", ejonno: "এজন্য", karon: "কারণ",
  othoco: "অথচ", borong: "বরং", tobuo: "তবুও", tobu: "তবু", emon: "এমন",
  temon: "তেমন", jemon: "যেমন", eto: "এত", toto: "তত", joto: "যত",
  beshi: "বেশি", besi: "বেশি", kom: "কম", aro: "আরো", khanik: "খানিক",
  olpo: "অল্প", prochur: "প্রচুর", darun: "দারুণ", osadharon: "অসাধারণ", chomotkar: "চমৎকার",
  moja: "মজা",
  // common Bangladeshi names — sensible Bangla spellings
  maruf: "মারুফ", nusrat: "নুসরাত", rahul: "রাহুল", arif: "আরিফ", hasan: "হাসান",
  hossain: "হোসেন", hosain: "হোসেন", islam: "ইসলাম", ahmed: "আহমেদ", ahmad: "আহমাদ",
  fatema: "ফাতেমা", fatima: "ফাতিমা", ayesha: "আয়েশা", aisha: "আয়েশা", mariam: "মারিয়াম",
  tanvir: "তানভীর", sakib: "সাকিব", rakib: "রাকিব", nahid: "নাহিদ", fahim: "ফাহিম",
  rifat: "রিফাত", shanto: "শান্ত", santo: "শান্ত", mim: "মিম", riya: "রিয়া", sumi: "সুমি", ruma: "রুমা", shila: "শিলা", nabila: "নাবিলা",
  farhana: "ফারহানা", sharmin: "শারমিন", tasnim: "তাসনিম", jannat: "জান্নাত",
  imran: "ইমরান", kamrul: "কামরুল", rubel: "রুবেল", sumon: "সুমন", liton: "লিটন",
  mithun: "মিঠুন", joy: "জয়", bijoy: "বিজয়",
  nibir: "নিবির", sajid: "সাজিদ", akib: "আকিব", siam: "সিয়াম",
  mehadi: "মেহেদী", mehedi: "মেহেদী", shouvo: "শুভ", souvo: "শুভ",
};

/* Phonetic fallback for words not in the dictionary. */
const CONS: [string, string][] = [
  ["kh", "খ"], ["gh", "ঘ"], ["chh", "ছ"], ["ch", "চ"], ["jh", "ঝ"], ["th", "থ"],
  ["dh", "ধ"], ["ph", "ফ"], ["bh", "ভ"], ["sh", "শ"], ["zh", "ঝ"], ["ng", "ঙ"],
  ["k", "ক"], ["g", "গ"], ["j", "জ"], ["t", "ত"], ["d", "দ"], ["n", "ন"],
  ["p", "প"], ["f", "ফ"], ["b", "ব"], ["v", "ভ"], ["m", "ম"], ["r", "র"],
  ["l", "ল"], ["s", "স"], ["h", "হ"], ["z", "জ"], ["c", "ক"], ["q", "ক"],
  ["w", "ও"], ["x", "ক্স"], ["y", "য়"],
];
const VOWEL_SIGN: Record<string, string> = {
  aa: "া", a: "া", ee: "ী", e: "ে", i: "ি", oo: "ু", u: "ু",
  ou: "ৌ", oi: "ৈ", ai: "ৈ", ae: "ে", o: "ো",
};
const VOWEL_FREE: Record<string, string> = {
  aa: "আ", a: "আ", ee: "ঈ", e: "এ", i: "ই", oo: "উ", u: "উ",
  ou: "ঔ", oi: "ঐ", ai: "ঐ", ae: "এ", o: "ও",
};
const VOWELS = ["aa", "ee", "oo", "ou", "oi", "ai", "ae", "a", "e", "i", "o", "u"];

function transliterateWord(raw: string): string {
  const w = raw.toLowerCase().replace(/'/g, "");
  if (!w) return raw;
  let out = "";
  let i = 0;
  let prevWasCons = false;
  while (i < w.length) {
    const rest = w.slice(i);
    const vowel = VOWELS.find(v => rest.startsWith(v));
    if (vowel) {
      // Inherent-vowel heuristics: "o" between consonants is usually the
      // inherent অ (kotha -> কথা, shokal -> সকাল) and a short "a" closing a
      // syllable before a final consonant is often inherent too (bazar is
      // dictionary-covered; fallback keeps া which reads acceptably).
      const after = rest.slice(vowel.length);
      const nextIsCons = after.length > 0 && !VOWELS.some(v => after.startsWith(v));
      if (prevWasCons && vowel === "o" && nextIsCons && after.length > 1) {
        // inherent অ: no sign
      } else if (prevWasCons) {
        out += VOWEL_SIGN[vowel];
      } else {
        out += VOWEL_FREE[vowel];
      }
      i += vowel.length;
      prevWasCons = false;
      continue;
    }
    const cons = CONS.find(([c]) => rest.startsWith(c));
    if (cons) {
      // y at word start is য (j sound in Banglish names/words like "ye")
      out += cons[0] === "y" && i === 0 ? "য" : cons[1];
      i += cons[0].length;
      // conjunct: consonant directly followed by consonant gets hasant,
      // except word-final clusters which read fine without it
      const after = w.slice(i);
      const nextCons = CONS.find(([c]) => after.startsWith(c));
      if (nextCons && after.length > nextCons[0].length) out += "্";
      prevWasCons = true;
      continue;
    }
    i += 1; // unknown char: skip
  }
  return out || raw;
}

function convertWord(word: string, sentenceStart: boolean): string {
  const lower = word.toLowerCase();
  if (DICT[lower]) return DICT[lower];
  // Real English words inside Banglish stay English — they are spoken by
  // the English voice as their own segment, never turned into Bangla script.
  if (LOAN[lower] || ENGLISH.has(lower)) return word;
  // Capitalized unknown word mid-sentence is probably a name: keep it as-is
  // so the sender sees it preserved (they can edit the preview).
  if (!sentenceStart && /^[A-Z]/.test(word) && word.length > 1 && !/^[A-Z]+$/.test(word)) return word;
  return transliterateWord(word);
}

/** Convert one Banglish segment to Bangla script, preserving punctuation. */
export function banglishToBangla(text: string): string {
  let sentenceStart = true;
  return text.replace(/[A-Za-z][A-Za-z']*|[।.!?\n]/g, token => {
    if (/^[।.!?\n]$/.test(token)) { sentenceStart = true; return token; }
    const out = convertWord(token, sentenceStart);
    sentenceStart = false;
    return out;
  });
}

function wordsOf(text: string): string[] {
  return (text.match(WORD_RE) ?? []).map(w => w.toLowerCase());
}

export function detectKind(text: string): TextKind {
  const clean = text.trim();
  if (!clean) return "empty";
  const hasBangla = BN_RE.test(clean);
  const words = wordsOf(clean);
  if (!words.length) return hasBangla ? "bangla" : "empty";
  let banglish = 0, english = 0;
  for (const w of words) {
    if (MARKERS.has(w) || DICT[w]) banglish += 1;
    else if (ENGLISH.has(w) || LOAN[w]) english += 1;
  }
  const latin = words.length;
  // Sentence-level mix: an English greeting sentence + Banglish sentence
  // (or Bangla script) is mixed even if English words are a minority.
  const parts = clean.match(/[^।.!?\n]+[।.!?]?/g)?.map(s => s.trim()).filter(Boolean) ?? [];
  if (parts.length > 1) {
    const kinds = parts.map(part => {
      const pw = wordsOf(part);
      const pb = pw.filter(w => MARKERS.has(w) || DICT[w]).length;
      const pe = pw.filter(w => ENGLISH.has(w) || LOAN[w]).length;
      if (BN_RE.test(part) && !pw.length) return "bangla";
      if (pb >= 1 && pb >= pe) return "banglish";
      if (pe >= 1 && pb === 0) return "english";
      return "other";
    });
    const hasEn = kinds.includes("english");
    const hasBnSide = kinds.includes("banglish") || kinds.includes("bangla");
    if (hasEn && hasBnSide) return "mixed";
  }
  const isBanglish = banglish >= 2 || (banglish >= 1 && banglish / latin >= 0.34);
  const isEnglish = english >= 2 || (english >= 1 && english / latin >= 0.5 && banglish === 0);
  if (hasBangla) return isBanglish || isEnglish ? "mixed" : "bangla";
  if (isBanglish && english >= 2 && english / latin >= 0.3) return "mixed";
  if (isBanglish) return "banglish";
  return "english";
}

/** Split one Banglish sentence into Bangla-script runs and English runs. */
function segmentBanglishSentence(text: string): TtsSegment[] {
  const tokens = text.match(/[A-Za-z][A-Za-z']*|[^A-Za-z]+/g) ?? [text];
  const segments: TtsSegment[] = [];
  let buf = "";
  let bufLocale: "bn" | "en" | null = null;
  const flush = () => {
    if (buf.trim() && bufLocale) segments.push({ text: buf.trim(), locale: bufLocale });
    buf = ""; bufLocale = null;
  };
  for (const tok of tokens) {
    const isWord = /^[A-Za-z]/.test(tok);
    const lower = tok.toLowerCase();
    const isEnglish = isWord && !DICT[lower] && (Boolean(LOAN[lower]) || ENGLISH.has(lower));
    const loc: "bn" | "en" = isEnglish ? "en" : "bn";
    if (bufLocale && loc !== bufLocale && isWord) flush();
    bufLocale = bufLocale ?? loc;
    if (loc !== bufLocale && !isWord) { buf += tok; continue; }
    buf += isEnglish ? tok : isWord ? convertWord(tok, false) : tok;
  }
  flush();
  return segments.length ? segments : [{ text: banglishToBangla(text), locale: "bn" }];
}

/** Split mixed text into sentence-ish segments, each with its own voice. */
function segmentMixed(text: string): TtsSegment[] {
  const parts = text.match(/[^।.!?\n]+[।.!?]?/g)?.map(s => s.trim()).filter(Boolean) ?? [text];
  const segments: TtsSegment[] = [];
  for (const part of parts) {
    const kind = detectKind(part);
    if (kind === "english") segments.push({ text: part, locale: "en" });
    else if (kind === "bangla") segments.push({ text: part, locale: "bn" });
    else if (kind === "banglish" || kind === "mixed") {
      segments.push(...segmentBanglishSentence(part));
    }
  }
  // Merge neighbours with the same locale.
  const merged: TtsSegment[] = [];
  for (const s of segments) {
    const last = merged[merged.length - 1];
    if (last && last.locale === s.locale) last.text += " " + s.text;
    else merged.push({ ...s });
  }
  return merged.filter(s => s.text.trim());
}

/**
 * Plan how a message should be spoken. `storedTtsText` (sender-edited
 * preview) wins when present; it is re-segmented but never re-converted
 * word-by-word if it already contains Bangla script.
 */
export function planTts(message: string, storedTtsText?: string): TtsPlan {
  const source = (storedTtsText?.trim() ? storedTtsText : message).trim();
  const kind = detectKind(source);
  if (kind === "empty") return { kind, ttsText: "", locale: "bn", segments: [], changed: false };
  if (kind === "bangla") {
    return { kind, ttsText: source, locale: "bn", segments: [{ text: source, locale: "bn" }], changed: false };
  }
  if (kind === "english") {
    return { kind, ttsText: source, locale: "en", segments: [{ text: source, locale: "en" }], changed: false };
  }
  if (kind === "banglish") {
    const segments = segmentBanglishSentence(source);
    const converted = segments.map(x => x.text).join(" ");
    return { kind, ttsText: converted, locale: "bn", segments, changed: converted !== source };
  }
  const segments = segmentMixed(source);
  const ttsText = segments.map(s => s.text).join(" ");
  const locale = segments.some(s => s.locale === "bn") ? "bn" : "en";
  return { kind, ttsText, locale, segments, changed: ttsText !== source };
}
