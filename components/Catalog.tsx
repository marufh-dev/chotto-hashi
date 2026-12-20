"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { OCCASIONS, TEMPLATES, type Locale } from "@chotto/core";
import { Reveal, TemplateArt, track } from "./ui";

export default function Catalog({ locale, initialOccasion = "all" }: { locale: Locale; initialOccasion?: string }) {
  const [occasion, setOccasion] = useState(initialOccasion);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => { try { setFavs(JSON.parse(localStorage.getItem("ch-favs") ?? "[]")); } catch {} }, []);
  const toggleFav = (slug: string) => {
    const next = favs.includes(slug) ? favs.filter(f => f !== slug) : [...favs, slug];
    setFavs(next); try { localStorage.setItem("ch-favs", JSON.stringify(next)); } catch {}
  };
  const list = useMemo(() => {
    let items = TEMPLATES.filter(t => occasion === "all" || t.occasion === occasion || (occasion === "free"));
    if (occasion === "free") items = TEMPLATES;
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(t => `${t.bn.name} ${t.en.name} ${t.bn.tagline} ${t.en.tagline}`.toLowerCase().includes(q));
    }
    if (sort === "name") items = [...items].sort((a, b) => a[locale].name.localeCompare(b[locale].name));
    if (sort === "favs") items = [...items].sort((a, b) => Number(favs.includes(b.slug)) - Number(favs.includes(a.slug)));
    return items;
  }, [occasion, query, sort, favs, locale]);
  const prefix = locale === "en" ? "/en" : "";
  return (
    <section aria-label={locale === "bn" ? "উপহারের তালিকা" : "Gift catalog"}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "18px 0" }}>
        <input aria-label={locale === "bn" ? "খুঁজো" : "Search"} placeholder={locale === "bn" ? "খুঁজো: জন্মদিন, মাফ, ঈদ…" : "Search: birthday, sorry, Eid…"}
          value={query} onChange={e => setQuery(e.target.value)} style={{ flex: "1 1 240px" }} />
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)} style={{ width: "auto" }}>
          <option value="featured">{locale === "bn" ? "সাজানো" : "Featured"}</option>
          <option value="name">{locale === "bn" ? "নাম অনুযায়ী" : "By name"}</option>
          <option value="favs">{locale === "bn" ? "পছন্দ আগে" : "Favourites first"}</option>
        </select>
      </div>
      <div className="rail" role="group" aria-label="Occasions" style={{ paddingBottom: 12 }}>
        {OCCASIONS.map(o => (
          <button key={o.id} className="chip" style={{ flex: "0 0 auto", fontSize: "1rem", padding: "9px 18px" }}
            aria-pressed={occasion === o.id} onClick={() => setOccasion(o.id)}>{o[locale]}</button>
        ))}
      </div>
      <div className="grid-cards">
        {list.map((t, i) => (
          <Reveal key={t.slug} delay={(i % 4) * 70}>
            <article className="card tcard">
              <Link href={`${prefix}/gifts/${t.slug}`} onClick={() => track("template_view")} style={{ textDecoration: "none" }}>
                <TemplateArt t={t} locale={locale} demo />
                <div style={{ padding: "16px 18px 18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
                    <h3 style={{ fontSize: "1.42rem" }}>{t[locale].name}</h3>
                    <span className="sticker" style={{ fontSize: ".82rem", background: "var(--accent-3)", color: "#fff" }}>
                      {locale === "bn" ? "ফ্রি" : "FREE"}</span>
                  </div>
                  <p style={{ margin: "6px 0 14px", color: "var(--ink-soft)" }}>{t[locale].tagline}</p>
                  <span className="btn" style={{ padding: "9px 18px" }}>{locale === "bn" ? "বানাও" : "Make it"}</span>
                </div>
              </Link>
              <button className="chip" aria-pressed={favs.includes(t.slug)} aria-label={`Favourite ${t[locale].name}`}
                style={{ margin: "0 18px 18px" }} onClick={() => toggleFav(t.slug)}>
                {favs.includes(t.slug) ? "♥" : "♡"} {locale === "bn" ? "পছন্দ" : "Save"}
              </button>
            </article>
          </Reveal>
        ))}
      </div>
      {list.length === 0 && <p style={{ fontWeight: 700 }}>{locale === "bn" ? "কিছু পাওয়া যায়নি, অন্য শব্দে খুঁজো।" : "Nothing found, try another word."}</p>}
    </section>
  );
}
