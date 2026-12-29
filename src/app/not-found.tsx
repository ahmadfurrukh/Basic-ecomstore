import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page container">
      <div className="empty">
        <h1>Page not found</h1>
        <p className="muted">The page you&apos;re looking for has moved or doesn&apos;t exist.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link href="/products" className="btn btn-dark">
            Shop all products
          </Link>
          <Link href="/" className="btn btn-outline">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
