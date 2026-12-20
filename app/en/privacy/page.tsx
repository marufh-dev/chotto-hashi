import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { EN_PAGES } from "@/lib/en-pages";
export const metadata = pageMetadata({ title: "Privacy policy · Chotto Hashi", description: "Chotto Hashi privacy: only what a gift needs is stored, links stay private, data is never sold, and the admin cannot read your message.", path: "/en/privacy", locale: "en", altPath: "/privacy" });
export default function Page() {
  return <StaticPage title={EN_PAGES.privacyTitle}>
    {EN_PAGES.privacyBody.map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
