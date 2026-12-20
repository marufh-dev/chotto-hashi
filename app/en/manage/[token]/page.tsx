import { Manage } from "@/components/Dashboards";
export const metadata = { title: "Manage", robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params; return <Manage token={token} locale="en" />;
}
