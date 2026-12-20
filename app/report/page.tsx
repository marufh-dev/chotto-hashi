import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({ title: "রিপোর্ট করো · ছোট্ট হাসি", description: "খারাপ বা হয়রানিমূলক উপহার রিপোর্ট করো: উপহারটা খুলে রিপোর্ট বাটনে কারণ লিখে পাঠাও, আমরা দেখে প্রয়োজনে লিংক বন্ধ করে দেব। জরুরি হলে ইমেইলও করা যাবে।", path: "/report" });
export default function Page() {
  return <StaticPage title="রিপোর্ট করো">
    <p>যে উপহারটা নিয়ে সমস্যা, সেটা খুলে নিচের রিপোর্ট বাটনে কারণ লিখে পাঠাও। আমরা দেখে প্রয়োজনে লিংক বন্ধ করে দেব।</p>
    <p>জরুরি হলে ইমেইল করো: <a href="mailto:hello@chottohashi.example">hello@chottohashi.example</a></p>
  </StaticPage>;
}
