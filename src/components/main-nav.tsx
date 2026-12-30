"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/lib/messages";

const { nav } = messages;

/** Marks the current section. Game pages belong to the catalog. */
export function MainNav() {
  return <MainNavLinks pathname={usePathname()} />;
}

export function MainNavLinks({ pathname }: { pathname?: string }) {
  const isGamePage = pathname?.startsWith("/games/");
  return (
    <nav aria-label={nav.label} className="flex gap-5 sm:ml-auto">
      <NavLink href="/" current={pathname === "/" ? "page" : isGamePage ? "true" : undefined}>
        {nav.catalog}
      </NavLink>
      <NavLink href="/sell" current={pathname === "/sell" ? "page" : undefined}>
        {nav.sell}
      </NavLink>
      <NavLink href="/transactions" current={pathname === "/transactions" ? "page" : undefined}>
        {nav.history}
      </NavLink>
    </nav>
  );
}

type NavLinkProps = {
  href: "/" | "/sell" | "/transactions";
  current?: "page" | "true";
  children: string;
};

function NavLink({ href, current, children }: NavLinkProps) {
  return (
    <Link href={href} aria-current={current} className="group flex min-h-11 items-center">
      <span className="border-b-2 border-transparent group-aria-[current]:border-current group-aria-[current]:font-semibold">
        {children}
      </span>
    </Link>
  );
}
