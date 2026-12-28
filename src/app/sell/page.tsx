import type { Metadata } from "next";
import { SellForm } from "@/components/sell-form";
import { messages } from "@/lib/messages";

export const metadata: Metadata = { title: messages.nav.sell };

export default function SellPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <SellForm />
    </main>
  );
}
