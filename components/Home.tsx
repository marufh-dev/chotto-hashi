import Link from "next/link";
import type { Locale } from "@chotto/core";
import { TEMPLATES } from "@chotto/core";
import Catalog from "./Catalog";
import { Reveal, TemplateArt } from "./ui";

const COPY = {
  bn: { sticker: "সব উপহার একদম ফ্রি", h1a: "ছোট্ট উপহার,", h1b: "বড় হাসি।",
    sub: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ বানাও, লিংকটা পাঠিয়ে দাও, ওর সাড়াটাও পেয়ে যাও। অ্যাকাউন্ট নেই, পেমেন্ট নেই।",
    cta: "ফ্রি উপহার বানাও", how: "কীভাবে কাজ করে", steps: ["বানাও", "পাঠাও", "সাড়া পাও"],
    stepText: ["নাম, বার্তা, ছবি আর থিম বেছে লাইভ প্রিভিউ দেখো।", "WhatsApp বা Messenger এ প্রাইভেট লিংক পাঠাও।", "ও খুললে, উত্তর দিলে, ম্যানেজ পেজে সব দেখতে পাবে।"],
    pick: "কী বলতে চাও?", faq: "সাধারণ জিজ্ঞাসা" },
  en: { sticker: "Every gift is free", h1a: "A little gift,", h1b: "a big smile.",
    sub: "Make an animated surprise in their name, send the link, and get their reply back. No account, no payment.",
    cta: "Create a free gift", how: "How it works", steps: ["Make", "Send", "Get the reply"],
    stepText: ["Pick name, message, photo and theme with a live preview.", "Send the private link on WhatsApp or Messenger.", "Opens and replies appear on your manage page."],
    pick: "What do you want to say?", faq: "Common questions" },
};
export default function Home({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const prefix = locale === "en" ? "/en" : "";
  const featured = TEMPLATES[0];
  return (
    <>
      <div className="marquee" aria-hidden>
        <span className="marquee-track">{Array.from({ length: 2 }).map((_, i) => (
          <span key={i}>🎁 {locale === "bn" ? "সব ফ্রি" : "ALL FREE"} ✦ {locale === "bn" ? "অ্যাকাউন্ট লাগবে না" : "NO ACCOUNT"} ✦ {locale === "bn" ? "লিংক পাঠাও, হাসি পাও" : "SEND A LINK, GET A SMILE"} ✦ 16 {locale === "bn" ? "টা টেমপ্লেট" : "TEMPLATES"} ✦&nbsp;</span>))}
        </span>
      </div>
      <div className="wrap">
        <section className="hero-grid">
          <div>
            <span className="sticker">{c.sticker}</span>
            <h1 style={{ fontSize: "clamp(3.2rem,9vw,6.4rem)", fontWeight: 800, marginTop: 16 }}>
              {c.h1a}<br /><span style={{ color: "var(--accent)" }}>{c.h1b}</span>
            </h1>
            <p style={{ fontSize: "1.24rem", maxWidth: 520 }}>{c.sub}</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
              <Link className="btn" href={`${prefix}/gifts/man-bhangano/make`}>{c.cta}</Link>
              <Link className="btn ghost" href={`${prefix}/gifts`}>{locale === "bn" ? "সব দেখো" : "Browse all"}</Link>
            </div>
          </div>
          <Reveal>
            <Link href={`${prefix}/gifts/${featured.slug}`} style={{ textDecoration: "none" }}>
              <article className="card tcard" style={{ transform: "rotate(1.6deg)" }}>
                <TemplateArt t={featured} locale={locale} demo />
                <div style={{ padding: 22 }}>
                  <h2 style={{ fontSize: "2rem" }}>{featured[locale].name}</h2>
                  <p>{featured[locale].tagline}. “{featured[locale].demo}”</p>
                  <span className="sticker" style={{ background: "var(--accent-3)", color: "#fff" }}>{locale === "bn" ? "ফ্রি" : "FREE"}</span>
                </div>
              </article>
            </Link>
          </Reveal>
        </section>

        <Reveal><h2 style={{ fontSize: "clamp(2rem,5vw,3.2rem)", marginTop: 26 }}>{c.pick}</h2></Reveal>
        <Catalog locale={locale} />

        <section aria-label={c.how} style={{ marginTop: 56 }}>
          <Reveal><h2 style={{ fontSize: "clamp(2rem,5vw,3.2rem)" }}>{c.how}</h2></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(260px,100%),1fr))", gap: 20, marginTop: 20 }}>
            {c.steps.map((s, i) => (
              <Reveal key={s} delay={i * 90}>
                <article className="card" style={{ padding: 24, transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
                  <p style={{ fontFamily: "var(--font-display)", fontSize: "3rem", fontWeight: 800, margin: 0, color: "var(--accent)" }}>{i + 1}</p>
                  <h3 style={{ fontSize: "1.6rem" }}>{s}</h3>
                  <p>{c.stepText[i]}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 56 }}>
          <Reveal><h2 style={{ fontSize: "clamp(2rem,5vw,3.2rem)" }}>{c.faq}</h2></Reveal>
          {[
            locale === "bn" ? ["সত্যিই ফ্রি?", "হ্যাঁ। সব টেমপ্লেট, ছবি, মিউজিক, ভয়েস নোট, সব ফ্রি।"] : ["Really free?", "Yes. Every template, photo, music and voice note is free."],
            locale === "bn" ? ["অ্যাকাউন্ট লাগবে?", "না। লিংক বানিয়ে পাঠালেই হলো। ম্যানেজ লিংকটা যত্নে রাখো।"] : ["Need an account?", "No. Create, send, done. Keep your manage link safe."],
            locale === "bn" ? ["লিংক কতদিন থাকবে?", "তুমি বেছে নিতে পারবে, সর্বোচ্চ এক বছর। পরে বাড়ানোও যাবে।"] : ["How long does the link live?", "You choose, up to one year, extendable later."],
          ].map(([q, a]) => (
            <details key={q} className="card" style={{ padding: "16px 20px", marginTop: 14 }}>
              <summary style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem", cursor: "pointer" }}>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
