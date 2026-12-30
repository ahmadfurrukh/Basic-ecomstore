"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";

/** Usually the shop's server waking up, so this tries again by itself. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });
  useEffect(() => {
    const timer = setInterval(retry, 10_000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <main className="page">
      <div className="empty">
        <h1>One moment, please</h1>
        <p className="muted">This page is taking longer than usual. It will try again by itself.</p>
        <button type="button" className="btn" onClick={retry}>
          Try now
        </button>
      </div>
    </main>
  );
}
