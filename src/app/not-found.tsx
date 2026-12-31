import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <div className="empty">
        <h1>We can&apos;t find that page</h1>
        <p>It may have moved. Search for what you wanted.</p>
        <form action="/search" className="search-form" role="search">
          <input className="input" type="search" name="q" placeholder="Chopper, lunch box, tawa…" aria-label="Search the shop" required />
          <button className="btn" type="submit">Search</button>
        </form>
        <Link href="/" className="textbtn"><span>Go to the home page</span></Link>
      </div>
    </main>
  );
}
