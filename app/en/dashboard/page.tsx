import type { Metadata } from "next";
import { Dashboard } from "@/components/Account";
export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };
export default function Page() { return <Dashboard locale="en" />; }
