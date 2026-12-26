import Link from "next/link";
import { messages } from "@/lib/messages";
import { Logo } from "./logo";

export function SiteHeader() {
  const { appName, nav } = messages;
  return (
    <header className="site-header border-b border-divider bg-header text-on-header">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-4 py-2">
        <Link href="/" className="flex min-h-11 items-center gap-3 text-xl font-semibold">
          <Logo />
          {appName}
        </Link>
        <nav aria-label={nav.label} className="flex gap-5 sm:ml-auto">
          <Link href="/" aria-current="page" className="flex min-h-11 items-center">
            <span className="border-b-2 font-semibold">{nav.catalog}</span>
          </Link>
          {/* These become links once their pages exist. */}
          <span className="flex min-h-11 items-center">{nav.sell}</span>
          <span className="flex min-h-11 items-center">{nav.history}</span>
        </nav>
      </div>
    </header>
  );
}
