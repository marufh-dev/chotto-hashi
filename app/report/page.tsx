import StaticPage from "@/components/StaticPage";
export const metadata = { title: "রিপোর্ট" };
export default function Page() {
  return <StaticPage title="রিপোর্ট করো">
    <p>যে উপহারটা নিয়ে সমস্যা, সেটা খুলে নিচের রিপোর্ট বাটনে কারণ লিখে পাঠাও। আমরা দেখে প্রয়োজনে লিংক বন্ধ করে দেব।</p>
    <p>জরুরি হলে ইমেইল করো: <a href="mailto:hello@chottohashi.example">hello@chottohashi.example</a></p>
  </StaticPage>;
}
