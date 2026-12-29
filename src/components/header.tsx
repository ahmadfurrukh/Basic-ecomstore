import type { PublicCategory } from "@commerce/sdk";
import Link from "next/link";

import { site } from "@/site.config";

import { CartButton } from "./cart-drawer";
import { MobileMenu, SearchToggle, type MenuItem } from "./header-client";
import { UserIcon } from "./icons";

/** Top-level categories and collections, each with its sub-categories, in the dashboard's order. */
export function menuFrom(categories: PublicCategory[]): MenuItem[] {
  return categories
    .filter((category) => category.parent_id === null)
    .map((category) => ({
      name: category.name,
      href: `/collections/${category.slug}`,
      children: categories
        .filter((child) => child.parent_id === category.id)
        .map((child) => ({ name: child.name, href: `/collections/${child.slug}` })),
    }));
}

export function Header({ storeName, categories }: { storeName: string; categories: PublicCategory[] }) {
  const menu = menuFrom(categories);
  return (
    <>
      {site.announcement && <div className="announcement">{site.announcement}</div>}
      <header className="site-header">
        <div className="container header-inner" style={{ position: "relative" }}>
          <div className="header-left">
            <MobileMenu items={menu} storeName={storeName} />
            <SearchToggle />
          </div>
          <Link href="/" className="brand">
            {storeName}
          </Link>
          <div className="header-right">
            <Link href="/account" className="icon-btn" aria-label="My account">
              <UserIcon />
            </Link>
            <CartButton />
          </div>
        </div>
        <nav className="desktop-nav" aria-label="Main">
          <ul className="container">
            <li>
              <Link href="/products">Shop all</Link>
            </li>
            {menu.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.name}</Link>
                {item.children.length > 0 && (
                  <div className="submenu">
                    {item.children.map((child) => (
                      <Link key={child.href} href={child.href}>
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
            <li>
              <Link href="/track">Track order</Link>
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}
