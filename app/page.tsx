import Home from "@/components/Home";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata, webAppLd, websiteLd } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "ছোট্ট হাসি · ফ্রি অনলাইন উপহার",
  description: "প্রিয়জনের নামে অ্যানিমেটেড সারপ্রাইজ উপহার বানাও, প্রাইভেট লিংক পাঠাও, ওর উত্তর আর প্রতিক্রিয়া পেয়ে যাও। সব উপহার একদম ফ্রি, অ্যাকাউন্ট লাগবে না।",
  path: "/", locale: "bn", altPath: "/en",
});
export default async function Page() {
  const settings = await getSettings();
  return <><JsonLd data={[organizationLd, websiteLd("bn"), webAppLd("bn")]} /><Home locale="bn" settings={settings} /></>;
}
