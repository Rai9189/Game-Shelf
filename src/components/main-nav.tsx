"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { messages } from "@/lib/messages";

const { nav } = messages;

/** Marks the current section. Game pages belong to the catalog. */
export function MainNav() {
  const pathname = usePathname();
  const isGamePage = pathname.startsWith("/games/");
  return <MainNavLinks catalog={pathname === "/" ? "page" : isGamePage ? "true" : undefined} />;
}

export function MainNavLinks({ catalog }: { catalog?: "page" | "true" }) {
  return (
    <nav aria-label={nav.label} className="flex gap-5 sm:ml-auto">
      <Link href="/" aria-current={catalog} className="group flex min-h-11 items-center">
        <span className="border-b-2 border-transparent group-aria-[current]:border-current group-aria-[current]:font-semibold">
          {nav.catalog}
        </span>
      </Link>
      {/* These become links once their pages exist. */}
      <span className="flex min-h-11 items-center">{nav.sell}</span>
      <span className="flex min-h-11 items-center">{nav.history}</span>
    </nav>
  );
}
