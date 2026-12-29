"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { CloseIcon, MenuIcon, SearchIcon } from "./icons";

export type MenuItem = { name: string; href: string; children: { name: string; href: string }[] };

export function MobileMenu({ items, storeName }: { items: MenuItem[]; storeName: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu whenever a link inside it changes the page.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button type="button" className="icon-btn mobile-only" aria-label="Menu" onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      {open && (
        <>
          <div className="overlay" onClick={() => setOpen(false)} />
          <aside className="drawer drawer-left" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="drawer-head">
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>{storeName}</strong>
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}>
                <CloseIcon />
              </button>
            </div>
            <nav className="drawer-body mobile-menu">
              <Link href="/products">Shop all</Link>
              {items.map((item) => (
                <div key={item.href}>
                  <Link href={item.href}>{item.name}</Link>
                  {item.children.length > 0 && (
                    <div className="sub">
                      {item.children.map((child) => (
                        <Link key={child.href} href={child.href}>
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <Link href="/track">Track your order</Link>
              <Link href="/account">My account</Link>
            </nav>
          </aside>
        </>
      )}
    </>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const current = useSearchParams().get("q") ?? "";
  const [q, setQ] = useState(current);
  return (
    <div className="search-bar">
      <form
        className="container search-form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          if (!q.trim()) return;
          router.push(`/search?q=${encodeURIComponent(q.trim())}`);
          onClose();
        }}
      >
        <input
          className="input"
          type="search"
          name="q"
          placeholder="Search products"
          aria-label="Search products"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          autoFocus
        />
        <button className="btn btn-dark" type="submit">
          Search
        </button>
      </form>
    </div>
  );
}

export function SearchToggle() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="icon-btn"
        aria-label="Search"
        aria-expanded={open}
        onClick={() => setOpen((shown) => !shown)}
      >
        <SearchIcon />
      </button>
      {open && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "100%", background: "var(--bg)" }}>
          <Suspense>
            <SearchPanel onClose={() => setOpen(false)} />
          </Suspense>
        </div>
      )}
    </>
  );
}
