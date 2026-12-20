import Home from "@/components/Home";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata, webAppLd, websiteLd } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "Chotto Hashi · Free Online Gifts",
  description: "Make a free animated surprise gift in their name, send the private link, and get their reply and reaction back. No account, no payment, ever.",
  path: "/en", locale: "en", altPath: "/",
});
export default async function Page() {
  const settings = await getSettings();
  return <><JsonLd data={[organizationLd, websiteLd("en"), webAppLd("en")]} /><Home locale="en" settings={settings} /></>;
}
