"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { useCart } from "./cart-provider";
import { CloseIcon, MenuIcon, SearchIcon } from "./icons";
import { useDialog } from "./use-dialog";

export type MenuItem = { name: string; href: string; children: { name: string; href: string }[] };
type Material = { name: string; urdu: string; href: string };

/** Closes menus on any page change, including one that only changes the ?tag= part. */
function OnMove({ run }: { run: () => void }) {
  const where = `${usePathname()}?${useSearchParams()}`;
  const last = useRef(where);
  useEffect(() => {
    if (last.current === where) return;
    last.current = where;
    run();
  }, [where, run]);
  return null;
}

export function HeaderBar({ storeName, items, materials }: { storeName: string; items: MenuItem[]; materials: Material[] }) {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const [open, setOpen] = useState<"" | "shop" | "menu" | "search">("");
  const box = useRef<HTMLElement>(null);
  const menu = useDialog(open === "menu", () => setOpen(""));
  const [close] = useState(() => () => setOpen(""));

  useEffect(() => {
    if (open !== "shop") return;
    const away = (event: KeyboardEvent | PointerEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target as Node)) setOpen("");
    };
    document.addEventListener("keydown", away);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", away);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <header ref={box} className={`head${pathname === "/" ? " over" : ""}`}>
      <Suspense>
        <OnMove run={close} />
      </Suspense>
      <div className="head-in pad">
        <nav aria-label="Main">
          <button type="button" className="burger" aria-label="Open menu" onClick={() => setOpen("menu")}>
            <MenuIcon />
          </button>
          <button type="button" className="wide-only" aria-expanded={open === "shop"} aria-controls="shop-menu" onClick={() => setOpen(open === "shop" ? "" : "shop")}>
            Shop
          </button>
          <Link className="wide-only" href="/products">New in</Link>
          <Link className="wide-only" href="/care">Care</Link>
          <Link className="wide-only" href="/about">About</Link>
        </nav>
        <Link className="mark" href="/" aria-label={`${storeName}, home`}>{storeName}</Link>
        <div className="tools">
          <button type="button" className="wide-only" onClick={() => setOpen("search")}>Search</button>
          <button type="button" className="slim-only iconbtn" aria-label="Search" onClick={() => setOpen("search")}>
            <SearchIcon />
          </button>
          <Link className="wide-only" href="/track">Track order</Link>
          <Link className="wide-only" href="/account">Account</Link>
          <button type="button" onClick={openDrawer} aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}>
            Bag ({count})
          </button>
        </div>
      </div>

      {open === "shop" && (
        <div className="drop" id="shop-menu">
          <div>
            <p className="h4">Shop by what it does</p>
            <ul className="cols">
              <li><Link href="/products">Everything</Link></li>
              {items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.name}</Link>
                  {item.children.map((child) => <Link key={child.href} href={child.href} className="child">{child.name}</Link>)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="h4">Shop by material</p>
            <ul>{materials.map((m) => <li key={m.href}><Link href={m.href}>{m.name}</Link></li>)}</ul>
          </div>
        </div>
      )}

      <dialog className="side left" aria-label="Menu" {...menu}>
        <div className="side-head">
          <span className="mark">{storeName}</span>
          <button type="button" className="iconbtn" aria-label="Close menu" onClick={close}><CloseIcon /></button>
        </div>
        <nav className="side-body" aria-label="Menu">
          <ul>
            <li><Link className="big" href="/products" onClick={close}>Everything</Link></li>
          </ul>
          <p className="h4 gap">Material</p>
          <ul>
            {materials.map((m) => (
              <li key={m.href}>
                <Link className="big" href={m.href} onClick={close}>
                  {m.name}
                  <span className="urdu" lang="ur" dir="rtl">{m.urdu}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="h4 gap">What it does</p>
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link className="big" href={item.href} onClick={close}>{item.name}</Link>
                {item.children.map((child) => <Link key={child.href} className="child" href={child.href} onClick={close}>{child.name}</Link>)}
              </li>
            ))}
          </ul>
          <ul className="gap">
            {[["Track an order", "/track"], ["Your account", "/account"], ["Delivery", "/delivery"], ["Exchanges", "/exchanges"], ["Care guides", "/care"], ["About us", "/about"], ["Contact", "/contact"]].map(([text, href]) => (
              <li key={href}><Link className="child" href={href} onClick={close}>{text}</Link></li>
            ))}
          </ul>
        </nav>
      </dialog>
      <SearchBox open={open === "search"} close={close} />
    </header>
  );
}

function SearchBox({ open, close }: { open: boolean; close: () => void }) {
  const router = useRouter();
  const dialog = useDialog(open, close);
  const [q, setQ] = useState("");
  const go = (text: string) => {
    if (!text.trim()) return;
    close();
    router.push(`/search?q=${encodeURIComponent(text.trim())}`);
  };
  return (
    <dialog className="side" aria-label="Search" {...dialog}>
      <form className="side-head" role="search" action="/search" onSubmit={(event) => { event.preventDefault(); go(q); }}>
        <label className="sr-only" htmlFor="find">Search the shop</label>
        <input id="find" name="q" type="search" autoFocus autoComplete="off" value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search tawa, jars, masala…" />
        <button type="submit" className="iconbtn" aria-label="Search"><SearchIcon /></button>
        <button type="button" className="iconbtn" aria-label="Close search" onClick={close}><CloseIcon /></button>
      </form>
      <div className="side-body">
        <p className="h4 gap">Try one of these</p>
        {["Karahi", "Tawa", "Masala", "Jars", "Chai"].map((word) => (
          <button key={word} type="button" className="big" onClick={() => go(word)}>{word}</button>
        ))}
      </div>
    </dialog>
  );
}
