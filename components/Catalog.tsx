"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { OCCASIONS, TEMPLATES, type Locale } from "@chotto/core";
import { artFor } from "@/lib/art";
import type { Settings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
import { Reveal, track } from "./ui";

const BLUR = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMic+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEyJyBmaWxsPScjZTlkZmM4Jy8+PC9zdmc+";
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (n: number, locale: Locale) =>
  locale === "bn" ? String(n).padStart(2, "0").replace(/\d/g, d => BN_DIGITS[Number(d)]) : String(n).padStart(2, "0");

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden focusable="false"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2"
      strokeLinejoin="round">
      <path d="M12 20.7C6.4 16.9 3 13.6 3 9.9 3 7.2 5 5 7.6 5c1.7 0 3.4.9 4.4 2.4C13 5.9 14.7 5 16.4 5 19 5 21 7.2 21 9.9c0 3.7-3.4 7-9 10.8Z" />
    </svg>
  );
}
function ArrowIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden focusable="false" fill="none"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="square">
      <path d="M3 12h17M14 5l7 7-7 7" />
    </svg>
  );
}

export default function Catalog({ locale, initialOccasion = "all", cardHeading = "h3", settings: settingsProp }: { locale: Locale; initialOccasion?: string; cardHeading?: "h2" | "h3"; settings?: Settings }) {
  const [fetched, setFetched] = useState<Settings | null>(null);
  const settings = settingsProp ?? fetched ?? ({
    templateOverrides: {},
    catalog: { bn: { searchPlaceholder: "খুঁজো: জন্মদিন, মাফ, ঈদ…" }, en: { searchPlaceholder: "Search: birthday, sorry, Eid…" } },
  } as Settings);
  const CardTitle = cardHeading;
  const [occasion, setOccasion] = useState(initialOccasion);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [favs, setFavs] = useState<string[]>([]);
  const [disabled, setDisabled] = useState<string[]>([]);
  useEffect(() => { try { setFavs(JSON.parse(localStorage.getItem("ch-favs") ?? "[]")); } catch {} }, []);
  useEffect(() => {
    let live = true;
    fetch("/api/settings")
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const list = (data as { disabledTemplates?: unknown } | null)?.disabledTemplates;
        if (live && Array.isArray(list)) setDisabled(list.filter((s): s is string => typeof s === "string"));
        if (live && data && typeof data === "object" && "templateOverrides" in data) setFetched(data as Settings);
      })
      .catch(() => { /* settings unavailable: show the full catalog */ });
    return () => { live = false; };
  }, []);
  const toggleFav = (slug: string) => {
    const next = favs.includes(slug) ? favs.filter(f => f !== slug) : [...favs, slug];
    setFavs(next); try { localStorage.setItem("ch-favs", JSON.stringify(next)); } catch {}
  };
  const list = useMemo(() => {
    const enabled = TEMPLATES.filter(t => !disabled.includes(t.slug));
    let items = enabled.filter(t => occasion === "all" || t.occasion === occasion || (occasion === "free"));
    if (occasion === "free") items = enabled;
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(t => { const d = tplDisplay(settings, t, locale); return `${t.bn.name} ${t.en.name} ${t.bn.tagline} ${t.en.tagline} ${d.name} ${d.tagline}`.toLowerCase().includes(q); });
    }
    if (sort === "name") items = [...items].sort((a, b) => tplDisplay(settings, a, locale).name.localeCompare(tplDisplay(settings, b, locale).name));
    if (sort === "favs") items = [...items].sort((a, b) => Number(favs.includes(b.slug)) - Number(favs.includes(a.slug)));
    return items;
  }, [occasion, query, sort, favs, locale, disabled, settings]);
  const prefix = locale === "en" ? "/en" : "";
  const occasionLabel = (id: string) => OCCASIONS.find(o => o.id === id)?.[locale] ?? id;
  return (
    <section aria-label={locale === "bn" ? "উপহারের তালিকা" : "Gift catalog"}>
      <div className="catalog-tools">
        <input aria-label={locale === "bn" ? "খুঁজো" : "Search"} placeholder={settings.catalog[locale].searchPlaceholder}
          value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="featured">{locale === "bn" ? "সাজানো" : "Featured"}</option>
          <option value="name">{locale === "bn" ? "নাম অনুযায়ী" : "By name"}</option>
          <option value="favs">{locale === "bn" ? "পছন্দ আগে" : "Favourites first"}</option>
        </select>
      </div>
      <div className="rail" role="group" aria-label="Occasions">
        {OCCASIONS.map((o, i) => (
          <button key={o.id} className="chip" aria-pressed={occasion === o.id}
            onClick={() => setOccasion(o.id)}>
            <span className="verm" style={{ fontWeight: 900 }}>{num(i, locale)}</span>{o[locale]}
          </button>
        ))}
      </div>
      <div className="grid-cards">
        {list.map((t, i) => {
          const fav = favs.includes(t.slug);
          const d = tplDisplay(settings, t, locale);
          return (
            <Reveal key={t.slug} delay={(i % 4) * 70}>
              <article className="ticket-card">
                <Link className="card-link" href={`${prefix}/gifts/${t.slug}`}
                  onClick={() => track("template_view")}>
                  <span className="img" style={{ display: "block" }}>
                    <Image src={artFor(t.slug)} alt={locale === "bn" ? `${d.name} উপহারের ছবি — ${d.tagline}` : `${d.name} gift illustration — ${d.tagline}`} fill loading="lazy"
                      sizes="(max-width:640px) 92vw, (max-width:1024px) 44vw, 300px"
                      placeholder="blur" blurDataURL={BLUR} />
                    <span className="num-badge">{num(TEMPLATES.indexOf(t) + 1, locale)}</span>
                    <span className="demo-overlay">“{t[locale].demo}”</span>
                  </span>
                  <span className="body" style={{ display: "block" }}>
                    <CardTitle>{d.name}</CardTitle>
                    <p>{d.tagline}</p>
                    <span className="make">{locale === "bn" ? "বানাও" : "Make it"}<ArrowIcon /></span>
                    <span className="stamp">{locale === "bn" ? "ফ্রি" : "FREE"}</span>
                  </span>
                  <span className="perf">
                    <span>{occasionLabel(t.occasion)}</span>
                    <span className="barcode" aria-hidden />
                  </span>
                </Link>
                <div className="fav-row" style={{ paddingTop: 14 }}>
                  <button className="chip" aria-pressed={fav} aria-label={`Favourite ${d.name}`}
                    onClick={() => toggleFav(t.slug)}
                    style={fav ? { color: "var(--verm)", borderColor: "var(--verm)" } : undefined}>
                    <HeartIcon filled={fav} />{locale === "bn" ? "পছন্দ" : "Save"}
                  </button>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
      {list.length === 0 && (
        <p className="empty-note" style={{ marginTop: 20 }}>
          {locale === "bn" ? "কিছু পাওয়া যায়নি, অন্য শব্দে খুঁজো।" : "Nothing found, try another word."}
        </p>
      )}
    </section>
  );
}
