import { BackToCatalog } from "@/components/back-to-catalog";
import { messages } from "@/lib/messages";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center">
      <h1 className="text-[28px] font-semibold">{messages.notFound.title}</h1>
      <p className="mt-2 text-muted">{messages.notFound.description}</p>
      <div className="mt-4">
        <BackToCatalog />
      </div>
    </main>
  );
}
