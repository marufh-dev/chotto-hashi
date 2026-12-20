import type { Metadata } from "next";
import { LoginForm } from "@/components/Account";
export const metadata: Metadata = { title: "Log in", description: "Log in to Chotto Hashi — sent and received gifts in one place.", robots: { index: false, follow: false } };
export default function Page() { return <div className="wrap auth-wrap"><LoginForm locale="en" /></div>; }
