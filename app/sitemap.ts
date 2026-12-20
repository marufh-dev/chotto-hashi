import type { MetadataRoute } from "next";
import { OCCASIONS, TEMPLATES } from "@chotto/core";
export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const urls = ["/", "/en", "/gifts", "/en/gifts", "/faq", "/about", "/privacy", "/terms", "/contact",
    ...TEMPLATES.flatMap(t => [`/gifts/${t.slug}`, `/en/gifts/${t.slug}`]),
    ...OCCASIONS.filter(o => o.id !== "all").map(o => `/occasion/${o.id}`)];
  return urls.map(u => ({ url: `${site}${u}`, changeFrequency: "weekly" as const, priority: u === "/" ? 1 : 0.7 }));
}
