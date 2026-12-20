import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { EN_PAGES } from "@/lib/en-pages";
export const metadata = pageMetadata({ title: "Terms · Chotto Hashi", description: "Chotto Hashi terms: free personal gifts, no harassment or fraud, link lifetime, reports, and the laws of Bangladesh.", path: "/en/terms", locale: "en", altPath: "/terms" });
export default function Page() {
  return <StaticPage title={EN_PAGES.termsTitle}>
    {EN_PAGES.termsBody.map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
