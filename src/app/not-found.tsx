import Link from "next/link";
import { messages } from "@/lib/messages";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center">
      <h1 className="text-[28px] font-semibold">{messages.notFound.title}</h1>
      <p className="mt-2 text-muted">{messages.notFound.description}</p>
      <Link href="/" className="mt-4 inline-flex min-h-11 items-center underline">
        {messages.nav.backToCatalog}
      </Link>
    </main>
  );
}
