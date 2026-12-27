"use client";

import { useEffect } from "react";
import { messages } from "@/lib/messages";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-16 text-center">
      <h1 className="text-[28px] font-semibold">{messages.error.title}</h1>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 min-h-11 rounded-[10px] border border-accent-border bg-accent px-7 font-semibold text-on-accent transition-colors duration-[120ms] hover:bg-accent-hover"
      >
        {messages.error.retry}
      </button>
    </main>
  );
}
