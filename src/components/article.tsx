/** The frame for plain text pages such as Delivery and Privacy. */
export function Article({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="page">
      <div className="article">
        <h1>{title}</h1>
        <div className="prose">{children}</div>
      </div>
    </main>
  );
}
