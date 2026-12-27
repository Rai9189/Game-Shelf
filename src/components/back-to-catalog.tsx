import Link from "next/link";
import { messages } from "@/lib/messages";

export function BackToCatalog() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2">
      <span aria-hidden="true">←</span>
      <span className="underline">{messages.nav.backToCatalog}</span>
    </Link>
  );
}
