import Image from "next/image";
import Link from "next/link";
import { OCCASIONS, TEMPLATES, type Locale } from "@chotto/core";
import { ART, artFor } from "@/lib/art";
import Catalog from "./Catalog";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
import { Reveal } from "./ui";

const BLUR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMic+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEyJyBmaWxsPScjZTlkZmM4Jy8+PC9zdmc+";
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (n: number, locale: Locale) =>
  locale === "bn" ? String(n).padStart(2, "0").replace(/\d/g, d => BN_DIGITS[Number(d)]) : String(n).padStart(2, "0");

export default function Home({ locale, settings = DEFAULT_SETTINGS }: { locale: Locale; settings?: Settings }) {
  const c = settings.home[locale];
  const free = locale === "bn" ? "ফ্রি" : "FREE";
  const ticketNo = locale === "bn" ? "নং" : "No.";
  const featuredDisplay = tplDisplay(settings, TEMPLATES[0], locale);
  const prefix = locale === "en" ? "/en" : "";
  const featured = TEMPLATES[0];
  const featuredOccasion = OCCASIONS.find(o => o.id === featured.occasion)?.[locale] ?? "";
  const indexOccasions = OCCASIONS.filter(o => o.id !== "all").slice(0, 6);
  const marqueeItems = c.marqueeItems.filter(m => m.trim());
  // Repeat inside each half so one half always overflows the viewport,
  // which is what makes the -50% loop seamless at any width / item count.
  const marqueeRepeats = marqueeItems.length
    ? Math.min(12, Math.max(3, Math.ceil(12 / marqueeItems.length)))
    : 0;
  const marqueeGroup = Array.from({ length: marqueeRepeats }, () => marqueeItems).flat();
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
          <p className="kicker">{c.kicker}</p>
          <h1 className="hero-title">
            {c.headline1}<br />
            <span className="verm">{c.headlineAccent1}</span>{" "}<span className="cobalt">{c.headlineAccent2}</span>
          </h1>
          <p className="hero-sub">{c.subtext}</p>
          <div className="hero-cta">
            <Link className="btn" href={`${prefix}/gifts/man-bhangano/make`}>{c.ctaText}</Link>
            <Link className="link-under" href={`${prefix}/gifts`}>{c.browseText}</Link>
          </div>
          <div className="hero-stats">
            {c.stats.map(s => (
              <div key={s.label}><b>{s.value}</b>{s.label}</div>
            ))}
          </div>
        </div>
        <Link className="ticket-float" href={`${prefix}/gifts/${featured.slug}`}
          aria-label={`${featuredDisplay.name} — ${featuredDisplay.tagline}`}>
          <span className="img" style={{ display: "block" }}>
            <Image src={artFor(featured.slug)} alt={locale === "bn" ? `${featuredDisplay.name} উপহারের ছবি — ${featuredDisplay.tagline}` : `${featuredDisplay.name} gift illustration — ${featuredDisplay.tagline}`} fill sizes="360px"
              placeholder="blur" blurDataURL={BLUR} />
            <span className="num-badge">{num(1, locale)}</span>
          </span>
          <span className="body" style={{ display: "block" }}>
            <p className="ticket-title">{featuredDisplay.name}</p>
            <p>{featuredDisplay.tagline}. “{featured[locale].demo}”</p>
            <span className="stamp">{free}</span>
          </span>
          <span className="perf" style={{ display: "flex" }}>
            <span>{ticketNo} {num(1, locale)} · {featuredOccasion}</span>
            <span className="barcode" aria-hidden />
          </span>
        </Link>
      </section>

      {marqueeItems.length > 0 && (
        <div className="marquee" aria-hidden>
          <div className="marquee-viewport">
            <div className="marquee-track">
              {[0, 1].map(half => (
                <div className="marquee-group" key={half}>
                  {marqueeGroup.map((item, i) => (
                    <span className="marquee-item" key={`${half}-${i}`}>
                      <span className={`marquee-text tone-${i % 4}`}>{item}</span>
                      <svg className="marquee-sep" viewBox="0 0 12 12" width="11" height="11" focusable="false">
                        <rect x="2.2" y="2.2" width="7.6" height="7.6" transform="rotate(45 6 6)" />
                      </svg>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="occasion-index" aria-label={locale === "bn" ? "উপলক্ষ" : "Occasions"}>
        {indexOccasions.map((o, i) => (
          <Link key={o.id} href={locale === "bn" ? `/occasion/${o.id}` : `/en/gifts`}>
            <span className="idx">{num(i + 1, locale)}</span>{o[locale]}
          </Link>
        ))}
      </nav>

      <div className="wrap">
        <section className="section" aria-label={c.pickHeading}>
          <Reveal>
            <div className="sec-head">
              <h2>{c.pickHeading}</h2>
              <p className="note">{c.pickNote}</p>
            </div>
          </Reveal>
          <Catalog locale={locale} settings={settings} />
        </section>

        <section className="section" aria-label={c.howHeading}>
          <Reveal>
            <div className="sec-head"><h2>{c.howHeading}</h2></div>
          </Reveal>
          <div className="steps">
            {c.steps.map((s, i) => (
              <article className="step" key={s.title}>
                <p className="no" aria-hidden>{num(i + 1, locale)}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" aria-label={c.faqHeading}>
          <Reveal>
            <div className="sec-head"><h2>{c.faqHeading}</h2></div>
          </Reveal>
          {c.faqPreview.map(({ q, a }) => (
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
