import StaticPage from "@/components/StaticPage";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata } from "@/lib/seo";
import { EN_PAGES } from "@/lib/en-pages";
export const metadata = pageMetadata({ title: "About · Chotto Hashi", description: "Why Chotto Hashi exists: turning the wish to make someone smile into an animated link, completely free, made in Bangladesh.", path: "/en/about", locale: "en", altPath: "/about" });
export default function Page() {
  return <><JsonLd data={organizationLd} /><StaticPage title={EN_PAGES.aboutTitle}>
    {EN_PAGES.aboutBody.map(p => <p key={p}>{p}</p>)}
  </StaticPage></>;
}
