export default function StaticPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="wrap" style={{ paddingTop: 34, maxWidth: 820 }}>
    <h1 style={{ fontSize: "clamp(2.4rem,6vw,4rem)" }}>{title}</h1>
    <div style={{ fontSize: "1.08rem" }}>{children}</div>
  </div>;
}
