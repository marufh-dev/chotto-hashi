import Home from "@/components/Home";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata, webAppLd, websiteLd } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "Chotto Hashi · Free Online Gifts",
  description: "Make a free animated surprise gift in their name, send the private link, and get their reply and reaction back. No account, no payment, ever.",
  path: "/en", locale: "en", altPath: "/",
});
export default function Page() {
  return <><JsonLd data={[organizationLd, websiteLd("en"), webAppLd("en")]} /><Home locale="en" /></>;
}
