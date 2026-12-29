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

/** Categories shown in the desktop bar. Any others go under "More". */
const MENU_LIMIT = 3;

function NavItem({ item }: { item: MenuItem }) {
  return (
    <li>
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
  );
}

export function Header({ storeName, categories }: { storeName: string; categories: PublicCategory[] }) {
  const menu = menuFrom(categories);
  const extra = menu.slice(MENU_LIMIT);
  return (
    <>
      {site.announcement && <div className="announcement">{site.announcement}</div>}
      <header className="site-header">
        <div className="container header-inner">
          <MobileMenu items={menu} storeName={storeName} />
          <Link href="/" className="brand">
            {storeName}
          </Link>
          <nav className="desktop-nav" aria-label="Main">
            <ul>
              <li>
                <Link href="/products">Shop all</Link>
              </li>
              {menu.slice(0, MENU_LIMIT).map((item) => (
                <NavItem key={item.href} item={item} />
              ))}
              {extra.length > 0 && <NavItem item={{ name: "More", href: "/products", children: extra }} />}
              <li>
                <Link href="/track">Track order</Link>
              </li>
            </ul>
          </nav>
          <div className="header-right">
            <SearchToggle />
            <Link href="/account" className="icon-btn desktop-only" aria-label="My account">
              <UserIcon />
            </Link>
            <CartButton />
          </div>
        </div>
      </header>
    </>
  );
}
