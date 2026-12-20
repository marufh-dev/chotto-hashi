import type { Metadata } from "next";
import { Dashboard } from "@/components/Account";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Dashboard />;
}
