import type { PublicCategory } from "@commerce/sdk";

import { site } from "@/site.config";

import { HeaderBar, type MenuItem } from "./header-client";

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
  const materials = site.materials.map((m) => ({ name: m.name, urdu: m.urdu, href: `/products?tag=${m.tag}` }));
  return (
    <>
      {site.announcement && <p className="say">{site.announcement}</p>}
      <HeaderBar storeName={storeName} items={menuFrom(categories)} materials={materials} searches={site.searches} />
    </>
  );
}
