export default function StaticPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wrap page-head">
      <p className="kicker">সব উপহার একদম ফ্রি</p>
      <h1>{title}</h1>
      <div className="static-rule" aria-hidden />
      <div className="static-prose">{children}</div>
    </div>
  );
}
