import StaticPage from "@/components/StaticPage";
import JsonLd from "@/components/JsonLd";
import { organizationLd, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({ title: "আমাদের কথা · ছোট্ট হাসি", description: "ছোট্ট হাসি কেন: প্রিয়জনকে হাসানোর ইচ্ছাটাকে অ্যানিমেটেড লিংকে বদলে দেওয়া, একদম ফ্রি। বাংলাদেশের মানুষের জন্য বাংলায় তৈরি, মা-বাবা, শিক্ষক, বন্ধু সবার জন্য।", path: "/about" });
export default function Page() {
  return <><JsonLd data={organizationLd} /><StaticPage title="ছোট্ট হাসি কেন?">
    <p>বড় উপহার কেনার সামর্থ্য সবার সবসময় থাকে না, কিন্তু প্রিয়জনকে হাসানোর ইচ্ছাটা থাকে। ছোট্ট হাসি সেই ইচ্ছাটাকেই একটা অ্যানিমেটেড লিংকে বদলে দেয়, একদম ফ্রি।</p>
    <p>বাংলাদেশের মানুষের জন্য, বাংলায় তৈরি। মা-বাবা, শিক্ষক, বন্ধু, প্রিয়জন, সবার জন্যই এখানে কিছু না কিছু আছে।</p>
  </StaticPage></>;
}
