"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page container">
      <div className="empty">
        <h1>Something went wrong</h1>
        <p className="muted">We couldn&apos;t load this page. Please try again in a moment.</p>
        <button type="button" className="btn btn-dark" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
