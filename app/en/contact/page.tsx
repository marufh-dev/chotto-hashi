import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { EN_PAGES } from "@/lib/en-pages";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "Contact · Chotto Hashi", description: "Contact Chotto Hashi for help, feedback or problems. For harmful content, the Report button on the gift is fastest.", path: "/en/contact", locale: "en", altPath: "/contact" });
export default async function Page() {
  const s = await getSettings();
  const email = s.contactEmail && !s.contactEmail.endsWith(".example") ? s.contactEmail : "";
  return <StaticPage title={EN_PAGES.contactTitle}>
    {email && <p>Email us: <a href={`mailto:${email}`}>{email}</a></p>}
    {s.contactPhone && <p>Phone: <a href={`tel:${s.contactPhone}`}>{s.contactPhone}</a></p>}
    {s.contactAddress && <p>Address: {s.contactAddress}</p>}
    {EN_PAGES.contactBody.map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
