"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { useCart } from "./cart-provider";
import { BagIcon, CloseIcon, GridIcon, HeartIcon, HomeIcon, MenuIcon, SearchIcon, TruckIcon, UserIcon } from "./icons";
import { useDialog } from "./use-dialog";
import { useSaved } from "@/lib/saved";
import { site } from "@/site.config";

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

export function HeaderBar({ storeName, items, materials, searches }: { storeName: string; items: MenuItem[]; materials: Material[]; searches: string[] }) {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const saved = useSaved().length;
  const [open, setOpen] = useState<"" | "shop" | "menu">("");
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

  // The product page and checkout have their own button at the bottom of a phone, so the bar stays off there.
  const dock = !/^\/(products\/.|checkout|cart)/.test(pathname);
  const bagLabel = `Bag, ${count} ${count === 1 ? "item" : "items"}`;
  return (
    <>
      <header ref={box} className="head">
        <Suspense>
          <OnMove run={close} />
        </Suspense>
        <div className="head-in pad">
          <div className="row" style={{ gap: 4, flexWrap: "nowrap" }}>
            <button type="button" className="burger slim-only" aria-label="Open menu" onClick={() => setOpen("menu")}>
              <MenuIcon />
            </button>
            <Link className="mark" href="/" aria-label={`${storeName}, home`}>{storeName}<span lang="ur" dir="rtl">{site.urduName}</span></Link>
          </div>
          <Suspense fallback={<div className="find" style={{ minHeight: 49 }} />}>
            <Find searches={searches} />
          </Suspense>
          <div className="tools">
            <Link className="wide-only" href="/track"><TruckIcon />Track order</Link>
            <Link className="wide-only" href="/account" aria-label="Account"><UserIcon /></Link>
            <Link className="slim-only" href="/account" aria-label="Account"><UserIcon /></Link>
            <Link href="/saved" aria-label={`Saved items, ${saved}`}><HeartIcon />{saved > 0 && <span className="count">{saved}</span>}</Link>
            <button type="button" onClick={openDrawer} aria-label={bagLabel}>
              <BagIcon />
              {count > 0 && <span className="count">{count}</span>}
            </button>
          </div>
        </div>
        <nav className="bar pad wide-only" aria-label="Main">
          <button type="button" className={open === "shop" ? "on" : ""} aria-expanded={open === "shop"} aria-controls="shop-menu" onClick={() => setOpen(open === "shop" ? "" : "shop")}>
            <MenuIcon className="icon-sm" />Shop
          </button>
          <Link href="/products?tag=trending">Trending</Link>
          {items.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.name}</Link>)}
          <Link href="/products?tag=ramadan">Ramadan</Link>
        </nav>

        {open === "shop" && (
          <div className="drop pad" id="shop-menu">
            <div>
              <p className="h4">All categories</p>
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
              <p className="h4">By material</p>
              <ul className="cols" style={{ columns: 2 }}>{materials.map((m) => <li key={m.href}><Link href={m.href}>{m.name}</Link></li>)}</ul>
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
            <li><Link className="big" href="/products?tag=trending" onClick={close}>Trending now</Link></li>
            <li><Link className="big" href="/products" onClick={close}>Everything</Link></li>
            {items.map((item) => (
              <li key={item.href}>
                <Link className="big" href={item.href} onClick={close}>{item.name}</Link>
                {item.children.map((child) => <Link key={child.href} className="child" href={child.href} onClick={close}>{child.name}</Link>)}
              </li>
            ))}
          </ul>
          <p className="h4 gap below" style={{ marginBottom: 10 }}>By material</p>
          <div className="chips">{materials.map((m) => <Link key={m.href} className="chip" href={m.href} onClick={close}>{m.name}</Link>)}</div>
          <ul className="gap">
            {[["Track an order", "/track"], ["Your account", "/account"], ["Delivery", "/delivery"], ["Exchanges", "/exchanges"], ["Care guides", "/care"], ["About us", "/about"], ["Contact", "/contact"]].map(([text, href]) => (
              <li key={href}><Link className="child" href={href} onClick={close}>{text}</Link></li>
            ))}
          </ul>
        </nav>
      </dialog>
      </header>
      {dock && (
        <nav className="dock" aria-label="Quick links">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}><HomeIcon />Home</Link>
          <button type="button" onClick={() => setOpen("menu")}><GridIcon />Categories</button>
          <Link href="/track" aria-current={pathname === "/track" ? "page" : undefined}><TruckIcon />Track order</Link>
          <button type="button" onClick={openDrawer} aria-label={`${bagLabel}, open`}><BagIcon />Bag{count > 0 && <span className="count">{count}</span>}</button>
        </nav>
      )}
    </>
  );
}

/** The search box, always in view. It keeps the words you searched for. */
function Find({ searches }: { searches: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const current = pathname === "/search" ? (params.get("q") ?? "") : "";
  return (
    <form
      key={current}
      className="find"
      role="search"
      action="/search"
      onSubmit={(event) => {
        event.preventDefault();
        const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
        if (!q) return;
        (document.activeElement as HTMLElement | null)?.blur();
        router.push(`/search?q=${encodeURIComponent(q)}`);
      }}
    >
      <label className="sr-only" htmlFor="find">Search the shop</label>
      <input id="find" name="q" type="search" autoComplete="off" list="find-words" defaultValue={current} placeholder="Search karahi, chopper, masala box" enterKeyHint="search" />
      <datalist id="find-words">{searches.map((word) => <option key={word} value={word} />)}</datalist>
      <button type="submit" aria-label="Search"><SearchIcon /></button>
    </form>
  );
}
