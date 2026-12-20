import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "রিপোর্ট করো · ছোট্ট হাসি", description: "খারাপ বা হয়রানিমূলক উপহার রিপোর্ট করো: উপহারটা খুলে রিপোর্ট বাটনে কারণ লিখে পাঠাও, আমরা দেখে প্রয়োজনে লিংক বন্ধ করে দেব।", path: "/report" });
export default async function Page() {
  const s = await getSettings();
  const email = s.contactEmail && !s.contactEmail.endsWith(".example") ? s.contactEmail : "";
  return <StaticPage title="রিপোর্ট করো">
    <p>যে উপহারটা নিয়ে সমস্যা, সেটা খুলে উপরে ডানদিকের রিপোর্ট বাটনে কারণ লিখে পাঠাও। রিপোর্ট পেলেই শুধু সেই উপহারের বার্তা যাচাই করে প্রয়োজনে লিংক বন্ধ করে দেব — রিপোর্ট ছাড়া অ্যাডমিন কারো বার্তা দেখতে পারে না।</p>
    {email
      ? <p>জরুরি হলে ইমেইল করো: <a href={`mailto:${email}`}>{email}</a></p>
      : <p>রিপোর্ট বাটনটাই সবচেয়ে দ্রুত উপায় — রিপোর্ট সরাসরি মডারেশন সারিতে যায়।</p>}
  </StaticPage>;
}
