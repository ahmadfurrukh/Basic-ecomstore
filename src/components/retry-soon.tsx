"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function RetrySoon() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 10_000);
    return () => clearInterval(timer);
  }, [router]);
  return (
    <button type="button" className="btn" onClick={() => router.refresh()}>
      Try now
    </button>
  );
}
