import { MyGifts } from "@/components/Dashboards";
export const metadata = { title: "My gifts", robots: { index: false, follow: false } };
export default function Page() { return <MyGifts locale="en" />; }
