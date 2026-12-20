import Link from "next/link";
import { notFound } from "next/navigation";
import { TEMPLATES, templateBySlug, type Locale } from "@chotto/core";
import Builder from "./Builder";
import { TemplateArt } from "./ui";

export function TemplateDetail({ slug, locale }: { slug: string; locale: Locale }) {
  const tpl = templateBySlug(slug);
  if (!tpl) notFound();
  const prefix = locale === "en" ? "/en" : "";
  const related = TEMPLATES.filter(t => t.slug !== slug && t.occasion === tpl.occasion).slice(0, 3);
  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <p><Link href={`${prefix}/gifts`}>← {locale === "bn" ? "সব উপহার" : "All gifts"}</Link></p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(340px,100%),1fr))", gap: 30, alignItems: "start" }}>
        <article className="card" style={{ overflow: "hidden", transform: "rotate(-1deg)" }}>
          <TemplateArt t={tpl} locale={locale} demo />
          <div style={{ padding: 24 }}>
            <span className="sticker" style={{ background: "var(--accent-3)", color: "#fff" }}>{locale === "bn" ? "একদম ফ্রি" : "Completely free"}</span>
            <h1 style={{ fontSize: "clamp(2.4rem,6vw,3.8rem)", marginTop: 12 }}>{tpl[locale].name}</h1>
            <p style={{ fontSize: "1.18rem" }}>{tpl[locale].tagline}. “{tpl[locale].demo}”</p>
            <ul>
              <li>{locale === "bn" ? "নাম, বার্তা, ছবি, মিউজিক, ভয়েস নোট" : "Name, message, photo, music, voice note"}</li>
              <li>{locale === "bn" ? "লাইভ প্রিভিউ, তারপর প্রাইভেট লিংক" : "Live preview, then a private link"}</li>
              <li>{locale === "bn" ? "ওর উত্তর আর প্রতিক্রিয়া ম্যানেজ পেজে" : "Replies and reactions on your manage page"}</li>
            </ul>
            <Link className="btn" href={`${prefix}/gifts/${slug}/make`}>
              {locale === "bn" ? "এই উপহারটা বানাও" : "Make this gift"}</Link>
          </div>
        </article>
        <div>
          <h2 style={{ fontSize: "2rem" }}>{locale === "bn" ? "আরও পছন্দ হতে পারে" : "You may also like"}</h2>
          <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
            {(related.length ? related : TEMPLATES.slice(0, 3)).map(t => (
              <Link key={t.slug} href={`${prefix}/gifts/${t.slug}`} className="card" style={{ padding: 18, textDecoration: "none" }}>
                <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem" }}>{t[locale].name}</strong>
                <p style={{ margin: "4px 0 0" }}>{t[locale].tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
export function TemplateMake({ slug, locale }: { slug: string; locale: Locale }) {
  const tpl = templateBySlug(slug);
  if (!tpl) notFound();
  return (
    <div className="wrap" style={{ paddingTop: 34 }}>
      <span className="sticker">{locale === "bn" ? "ফ্রি · অ্যাকাউন্ট লাগবে না" : "Free · no account"}</span>
      <h1 style={{ fontSize: "clamp(2.4rem,6vw,4rem)", margin: "14px 0 24px" }}>{tpl[locale].name}</h1>
      <Builder tpl={tpl} locale={locale} />
    </div>
  );
}
