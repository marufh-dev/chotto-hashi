import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { EN_PAGES } from "@/lib/en-pages";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "Report · Chotto Hashi", description: "Report a harmful gift: open it, use the Report button, and we will review and disable the link if needed.", path: "/en/report", locale: "en", altPath: "/report" });
export default async function Page() {
  const s = await getSettings();
  const email = s.contactEmail && !s.contactEmail.endsWith(".example") ? s.contactEmail : "";
  return <StaticPage title={EN_PAGES.reportTitle}>
    {EN_PAGES.reportBody.map(p => <p key={p}>{p}</p>)}
    {email
      ? <p>Urgent? Email <a href={`mailto:${email}`}>{email}</a></p>
      : <p>The Report button is the fastest route — reports go straight to the moderation queue.</p>}
  </StaticPage>;
}
