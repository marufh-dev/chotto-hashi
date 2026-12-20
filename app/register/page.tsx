import type { Metadata } from "next";
import { RegisterForm } from "@/components/Account";

export const metadata: Metadata = {
  title: "অ্যাকাউন্ট খোলো",
  description: "ফ্রি অ্যাকাউন্ট খোলো — উপহারের খবর, উত্তর আর নোটিফিকেশন এক জায়গায় থাকবে।",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="wrap auth-wrap">
      <RegisterForm />
    </div>
  );
}
