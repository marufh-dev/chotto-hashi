import type { Metadata } from "next";
import { LoginForm } from "@/components/Account";

export const metadata: Metadata = {
  title: "লগিন",
  description: "ছোট্ট হাসি অ্যাকাউন্টে লগিন করো — পাঠানো আর পাওয়া উপহার এক জায়গায়।",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="wrap auth-wrap">
      <LoginForm />
    </div>
  );
}
