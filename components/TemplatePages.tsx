import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OCCASIONS, TEMPLATES, templateBySlug, type Locale } from "@chotto/core";
import { artFor } from "@/lib/art";
import { getSettings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
import Builder from "./Builder";

const BLUR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMic+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEyJyBmaWxsPScjZTlkZmM4Jy8+PC9zdmc+";
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (n: number, locale: Locale) =>
  locale === "bn" ? String(n).padStart(2, "0").replace(/\d/g, d => BN_DIGITS[Number(d)]) : String(n).padStart(2, "0");

function BackArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false" fill="none"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" style={{ verticalAlign: "-3px" }}>
      <path d="M21 12H4M10 5l-7 7 7 7" />
    </svg>
  );
}

export async function TemplateDetail({ slug, locale }: { slug: string; locale: Locale }) {
  const tpl = templateBySlug(slug);
  if (!tpl) notFound();
  const settings = await getSettings();
  const d = tplDisplay(settings, tpl, locale);
  const prefix = locale === "en" ? "/en" : "";
  // Same occasion first, then fill from the rest — never include itself
  // (the old slice(0,3) fallback listed man-bhangano on its own page).
  const related = [
    ...TEMPLATES.filter(t => t.slug !== slug && t.occasion === tpl.occasion),
    ...TEMPLATES.filter(t => t.slug !== slug && t.occasion !== tpl.occasion),
  ].slice(0, 3);
  const occasionLabel = OCCASIONS.find(o => o.id === tpl.occasion)?.[locale] ?? tpl.occasion;
  const index = TEMPLATES.indexOf(tpl) + 1;
  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <p style={{ margin: 0 }}>
        <Link className="link-under" href={`${prefix}/gifts`}>
          <BackArrow /> {locale === "bn" ? "সব উপহার" : "All gifts"}
        </Link>
      </p>
      <div className="detail-grid">
        <article className="detail-poster">
          <div className="img">
            <Image src={artFor(tpl.slug)} alt={locale === "bn" ? `${d.name} উপহারের ছবি — ${d.tagline}` : `${d.name} gift illustration — ${d.tagline}`} fill priority
              sizes="(max-width:900px) 92vw, 680px" placeholder="blur" blurDataURL={BLUR} />
            <span className="num-badge">{num(index, locale)}</span>
          </div>
          <div className="body">
            <p className="kicker">{locale === "bn" ? "সব উপহার একদম ফ্রি" : "Every gift is free"}</p>
            <h1>{d.name}</h1>
            <p className="lede">{d.tagline}. “{tpl[locale].demo}”</p>
            <ul className="detail-list">
              <li>{locale === "bn" ? "নাম, বার্তা, ছবি, মিউজিক, ভয়েস নোট" : "Name, message, photo, music, voice note"}</li>
              <li>{locale === "bn" ? "লাইভ প্রিভিউ, তারপর প্রাইভেট লিংক" : "Live preview, then a private link"}</li>
              <li>{locale === "bn" ? "ওর উত্তর আর প্রতিক্রিয়া ম্যানেজ পেজে" : "Replies and reactions on your manage page"}</li>
            </ul>
            <Link className="btn" href={`${prefix}/gifts/${slug}/make`}>
              {locale === "bn" ? "এই উপহারটা বানাও" : "Make this gift"}
            </Link>
            <span className="stamp">{locale === "bn" ? "ফ্রি" : "FREE"}</span>
          </div>
          <div className="perf">
            <span>{locale === "bn" ? "নং" : "No."} {num(index, locale)} · {occasionLabel}</span>
            <span className="barcode" aria-hidden />
          </div>
        </article>
        <div className="related-col">
          <p className="kicker">{occasionLabel}</p>
          <h2 className="related-heading">
            {locale === "bn" ? "আরও পছন্দ হতে পারে" : "You may also like"}
          </h2>
          <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
            {related.map(t => (
              <Link key={t.slug} href={`${prefix}/gifts/${t.slug}`} className="related-row">
                {(() => { const rd = tplDisplay(settings, t, locale); return (<>
                <span className="thumb">
                  <Image src={artFor(t.slug)} alt={locale === "bn" ? `${rd.name} উপহারের ছবি` : `${rd.name} gift illustration`} fill loading="lazy" sizes="104px"
                    placeholder="blur" blurDataURL={BLUR} />
                </span>
                <span>
                  <strong>{rd.name}</strong>
                  <p>{rd.tagline}</p>
                </span>
                </>); })()}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export async function TemplateMake({ slug, locale }: { slug: string; locale: Locale }) {
  const tpl = templateBySlug(slug);
  if (!tpl) notFound();
  const settings = await getSettings();
  const d = tplDisplay(settings, tpl, locale);
  return (
    <div className="wrap page-head">
      <p className="kicker">{locale === "bn" ? "সব উপহার একদম ফ্রি" : "Every gift is free"}</p>
      <h1>{d.name}</h1>
      <p style={{ fontSize: "1.14rem", margin: "10px 0 28px", color: "var(--ink-soft)" }}>
        {d.tagline} · {locale === "bn" ? "ফ্রি · অ্যাকাউন্ট লাগবে না" : "Free · no account"}
      </p>
      <Builder tpl={tpl} locale={locale} />
    </div>
  );
}
