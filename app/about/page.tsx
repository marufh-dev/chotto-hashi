import StaticPage from "@/components/StaticPage";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata } from "@/lib/seo";
import { getSettings, paragraphs } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "আমাদের কথা · ছোট্ট হাসি", description: "ছোট্ট হাসি কেন: প্রিয়জনকে হাসানোর ইচ্ছাটাকে অ্যানিমেটেড লিংকে বদলে দেওয়া, একদম ফ্রি। বাংলাদেশের মানুষের জন্য বাংলায় তৈরি, মা-বাবা, শিক্ষক, বন্ধু সবার জন্য।", path: "/about" });
export default async function Page() {
  const s = await getSettings();
  return <><JsonLd data={organizationLd} /><StaticPage title={s.pages.aboutTitle}>
    {paragraphs(s.pages.aboutBody).map(p => <p key={p}>{p}</p>)}
  </StaticPage></>;
}
