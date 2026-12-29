/** Shown when the API can't be reached or the store key is wrong, instead of an empty shop. */
export function SetupNotice() {
  return (
    <main className="page container">
      <div className="panel stack" style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ fontSize: "1.6rem" }}>This store isn&apos;t connected yet</h1>
        <p className="muted">
          The storefront couldn&apos;t load the store from the Commerce API. Check its settings in <code>.env.local</code> (or
          your host&apos;s environment variables):
        </p>
        <ul className="muted" style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <code>NEXT_PUBLIC_API_URL</code> points at the running API.
          </li>
          <li>
            <code>STORE_SECRET_KEY</code> is a live <code>sk_</code> key for this store, from the platform console.
          </li>
          <li>
            <code>NEXT_PUBLIC_STORE_KEY</code> is its <code>pk_</code> key, and this site&apos;s address is registered for the store.
          </li>
        </ul>
        <p className="small muted">Restart the storefront after changing them.</p>
      </div>
    </main>
  );
}
