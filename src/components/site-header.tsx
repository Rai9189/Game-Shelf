import Link from "next/link";
import { Suspense } from "react";
import { messages } from "@/lib/messages";
import { Logo } from "./logo";
import { MainNav, MainNavLinks } from "./main-nav";

export function SiteHeader() {
  return (
    <header className="site-header border-b border-divider bg-header text-on-header">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-4 py-2">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-xl font-semibold">
          <Logo />
          {messages.appName}
        </Link>
        {/* The path of a game page is only known at request time. */}
        <Suspense fallback={<MainNavLinks />}>
          <MainNav />
        </Suspense>
      </div>
    </header>
  );
}
