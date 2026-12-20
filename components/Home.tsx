import Image from "next/image";
import Link from "next/link";
import { OCCASIONS, TEMPLATES, type Locale } from "@chotto/core";
import { ART, artFor } from "@/lib/art";
import Catalog from "./Catalog";
import { Reveal } from "./ui";

const BLUR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMic+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEyJyBmaWxsPScjZTlkZmM4Jy8+PC9zdmc+";
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (n: number, locale: Locale) =>
  locale === "bn" ? String(n).padStart(2, "0").replace(/\d/g, d => BN_DIGITS[Number(d)]) : String(n).padStart(2, "0");

const COPY = {
  bn: { sticker: "সব উপহার একদম ফ্রি", h1a: "ছোট্ট উপহার,", h1b: ["বড়", "হাসি।"],
    sub: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ বানাও, লিংকটা পাঠিয়ে দাও, ওর সাড়াটাও পেয়ে যাও। অ্যাকাউন্ট নেই, পেমেন্ট নেই।",
    cta: "ফ্রি উপহার বানাও", browse: "সব দেখো", how: "কীভাবে কাজ করে",
    steps: ["বানাও", "পাঠাও", "সাড়া পাও"],
    stepText: ["নাম, বার্তা, ছবি আর থিম বেছে লাইভ প্রিভিউ দেখো।", "WhatsApp বা Messenger এ প্রাইভেট লিংক পাঠাও।", "ও খুললে, উত্তর দিলে, ম্যানেজ পেজে সব দেখতে পাবে।"],
    pick: "কী বলতে চাও?", pickNote: "প্রতিটা কার্ডই একটা ছোট্ট সিনেমা", faq: "সাধারণ জিজ্ঞাসা",
    stats: [["১৬", "টেমপ্লেট"], ["০৳", "সবসময় ফ্রি"], ["২ মিনিট", "বানাতে লাগে"]],
    marquee: ["সব ফ্রি", "অ্যাকাউন্ট লাগবে না", "লিংক পাঠাও, হাসি পাও", "১৬টা টেমপ্লেট"],
    free: "ফ্রি", ticketNo: "নং" },
  en: { sticker: "Every gift is free", h1a: "A little gift,", h1b: ["a big", "smile."],
    sub: "Make an animated surprise in their name, send the link, and get their reply back. No account, no payment.",
    cta: "Create a free gift", browse: "Browse all", how: "How it works",
    steps: ["Make", "Send", "Get the reply"],
    stepText: ["Pick name, message, photo and theme with a live preview.", "Send the private link on WhatsApp or Messenger.", "Opens and replies appear on your manage page."],
    pick: "What do you want to say?", pickNote: "Every card is a tiny film", faq: "Common questions",
    stats: [["16", "templates"], ["0", "always free"], ["2 min", "to make one"]],
    marquee: ["ALL FREE", "NO ACCOUNT", "SEND A LINK, GET A SMILE", "16 TEMPLATES"],
    free: "FREE", ticketNo: "No." },
};

export default function Home({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const prefix = locale === "en" ? "/en" : "";
  const featured = TEMPLATES[0];
  const featuredOccasion = OCCASIONS.find(o => o.id === featured.occasion)?.[locale] ?? "";
  const indexOccasions = OCCASIONS.filter(o => o.id !== "all").slice(0, 6);
  const marqueeRun = c.marquee.map(m => `${m}  /  `).join("");
  return (
    <>
      <section className="hero">
        <div className="hero-bg-wrap" aria-hidden>
          <div className="hero-bg">
            <Image src={ART.hero} alt="" fill priority sizes="100vw"
              placeholder="blur" blurDataURL={BLUR} />
          </div>
        </div>
        <div className="hero-scrim" aria-hidden />
        <div className="hero-grain" aria-hidden />
        <div className="hero-in">
          <p className="kicker">{c.sticker}</p>
          <h1 className="hero-title">
            {c.h1a}<br />
            <span className="verm">{c.h1b[0]}</span>{" "}<span className="cobalt">{c.h1b[1]}</span>
          </h1>
          <p className="hero-sub">{c.sub}</p>
          <div className="hero-cta">
            <Link className="btn" href={`${prefix}/gifts/man-bhangano/make`}>{c.cta}</Link>
            <Link className="link-under" href={`${prefix}/gifts`}>{c.browse}</Link>
          </div>
          <div className="hero-stats">
            {c.stats.map(([v, k]) => (
              <div key={k}><b>{v}</b>{k}</div>
            ))}
          </div>
        </div>
        <Link className="ticket-float" href={`${prefix}/gifts/${featured.slug}`}
          aria-label={`${featured[locale].name} — ${featured[locale].tagline}`}>
          <span className="img" style={{ display: "block" }}>
            <Image src={artFor(featured.slug)} alt={locale === "bn" ? `${featured.bn.name} উপহারের ছবি — ${featured.bn.tagline}` : `${featured.en.name} gift illustration — ${featured.en.tagline}`} fill sizes="360px"
              placeholder="blur" blurDataURL={BLUR} />
            <span className="num-badge">{num(1, locale)}</span>
          </span>
          <span className="body" style={{ display: "block" }}>
            <p className="ticket-title">{featured[locale].name}</p>
            <p>{featured[locale].tagline}. “{featured[locale].demo}”</p>
            <span className="stamp">{c.free}</span>
          </span>
          <span className="perf" style={{ display: "flex" }}>
            <span>{c.ticketNo} {num(1, locale)} · {featuredOccasion}</span>
            <span className="barcode" aria-hidden />
          </span>
        </Link>
      </section>

      <div className="marquee" aria-hidden>
        <span className="marquee-track">{marqueeRun.repeat(3)}{marqueeRun.repeat(3)}</span>
      </div>

      <nav className="occasion-index" aria-label={locale === "bn" ? "উপলক্ষ" : "Occasions"}>
        {indexOccasions.map((o, i) => (
          <Link key={o.id} href={locale === "bn" ? `/occasion/${o.id}` : `/en/gifts`}>
            <span className="idx">{num(i + 1, locale)}</span>{o[locale]}
          </Link>
        ))}
      </nav>

      <div className="wrap">
        <section className="section" aria-label={c.pick}>
          <Reveal>
            <div className="sec-head">
              <h2>{c.pick}</h2>
              <p className="note">{c.pickNote}</p>
            </div>
          </Reveal>
          <Catalog locale={locale} />
        </section>

        <section className="section" aria-label={c.how}>
          <Reveal>
            <div className="sec-head"><h2>{c.how}</h2></div>
          </Reveal>
          <div className="steps">
            {c.steps.map((s, i) => (
              <article className="step" key={s}>
                <p className="no" aria-hidden>{num(i + 1, locale)}</p>
                <h3>{s}</h3>
                <p>{c.stepText[i]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" aria-label={c.faq}>
          <Reveal>
            <div className="sec-head"><h2>{c.faq}</h2></div>
          </Reveal>
          {[
            locale === "bn" ? ["সত্যিই ফ্রি?", "হ্যাঁ। সব টেমপ্লেট, ছবি, মিউজিক, ভয়েস নোট, সব ফ্রি।"] : ["Really free?", "Yes. Every template, photo, music and voice note is free."],
            locale === "bn" ? ["অ্যাকাউন্ট লাগবে?", "না। লিংক বানিয়ে পাঠালেই হলো। ম্যানেজ লিংকটা যত্নে রাখো।"] : ["Need an account?", "No. Create, send, done. Keep your manage link safe."],
            locale === "bn" ? ["লিংক কতদিন থাকবে?", "তুমি বেছে নিতে পারবে, সর্বোচ্চ এক বছর। পরে বাড়ানোও যাবে।"] : ["How long does the link live?", "You choose, up to one year, extendable later."],
          ].map(([q, a]) => (
            <details key={q} className="faq-item">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
