import type { Metadata } from "next";
import { RegisterForm } from "@/components/Account";
export const metadata: Metadata = { title: "Create account", description: "Create a free account — gift updates, replies and notifications in one place.", robots: { index: false, follow: false } };
export default function Page() { return <div className="wrap auth-wrap"><RegisterForm locale="en" /></div>; }
