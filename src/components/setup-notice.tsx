import { RetrySoon } from "./retry-soon";

/** Shown when the API can't be reached. Shoppers get a plain message that retries; developers also get the cause. */
export function SetupNotice() {
  return (
    <main className="page under">
      <div className="empty">
        <h1>We&apos;re opening the shop</h1>
        <p className="muted">
          This can take up to a minute. The page will refresh by itself.
        </p>
        <RetrySoon />
        {process.env.NODE_ENV !== "production" && (
          <p className="small muted" style={{ maxWidth: 560 }}>
            For the developer: the Commerce API did not answer. Check NEXT_PUBLIC_API_URL and STORE_SECRET_KEY in .env.local, then
            restart.
          </p>
        )}
      </div>
    </main>
  );
}
