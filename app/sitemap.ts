import type { MetadataRoute } from "next";
import { OCCASIONS, TEMPLATES } from "@chotto/core";
import { SITE_URL } from "@/lib/seo";

// Content last changed with the SEO/content pass; bump when pages change.
const LAST_MODIFIED = new Date("2026-12-20T00:00:00+06:00");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/en", priority: 0.9 },
    { path: "/gifts", priority: 0.9 },
    { path: "/en/gifts", priority: 0.8 },
    { path: "/faq", priority: 0.6 },
    { path: "/about", priority: 0.6 },
    { path: "/contact", priority: 0.5 },
    { path: "/report", priority: 0.4 },
    { path: "/privacy", priority: 0.4 },
    { path: "/terms", priority: 0.4 },
    { path: "/en/faq", priority: 0.5 },
    { path: "/en/about", priority: 0.5 },
    { path: "/en/contact", priority: 0.4 },
    { path: "/en/report", priority: 0.3 },
    { path: "/en/privacy", priority: 0.3 },
    { path: "/en/terms", priority: 0.3 },
    ...TEMPLATES.flatMap(t => [
      { path: `/gifts/${t.slug}`, priority: 0.8 },
      { path: `/en/gifts/${t.slug}`, priority: 0.7 },
      { path: `/gifts/${t.slug}/make`, priority: 0.7 },
      { path: `/en/gifts/${t.slug}/make`, priority: 0.6 },
    ]),
    ...OCCASIONS.filter(o => o.id !== "all").map(o => ({ path: `/occasion/${o.id}`, priority: 0.7 })),
  ];
  return paths.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "weekly" as const,
    priority,
  }));
}
