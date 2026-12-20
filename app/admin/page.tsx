import type { Metadata } from "next";
import { AdminPanel } from "@/components/Account";

export const metadata: Metadata = {
  title: "অ্যাডমিন",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <AdminPanel />;
}
