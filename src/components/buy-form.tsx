"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import { buyGame, type BuyResult } from "@/app/actions";
import type { Game } from "@/db/schema";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";

const text = messages.buy;

// These mean the page still shows an old price or stock.
const STALE_PAGE_CODES = ["PRICE_CHANGED", "OUT_OF_STOCK", "NOT_FOUND"];

/** Stays mounted when the last unit is sold, so the buyer still sees the result. */
export function BuyForm({ game }: { game: Pick<Game, "id" | "price" | "stock"> }) {
  const router = useRouter();
  const id = useId();
  const [cash, setCash] = useState("");
  const [result, setResult] = useState<BuyResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const outcomeRef = useRef<HTMLDivElement>(null);

  // Next.js keeps visited pages in memory. Coming back should start a new purchase.
  useLayoutEffect(() => {
    return () => {
      setCash("");
      setResult(null);
    };
  }, []);

  // Moving focus makes screen readers announce the result.
  useEffect(() => {
    if (result) (outcomeRef.current ?? inputRef.current)?.focus();
  }, [result]);

  function submit() {
    startTransition(async () => {
      const next = await buyGame({
        gameId: String(game.id),
        cash,
        expectedPrice: String(game.price),
      }).catch((): BuyResult => ({ ok: false, code: "UNEXPECTED", message: text.unexpected }));
      // One transition, so the result and the new price or stock appear together.
      // refresh() in the action left the page unchanged in Next.js 16.5.
      startTransition(() => {
        setResult(next);
        if (next.ok || STALE_PAGE_CODES.includes(next.code)) router.refresh();
      });
    });
  }

  const isSoldOut = game.stock === 0;
  if (isSoldOut && !result) return null;

  if (result?.ok || (result && isSoldOut)) {
    return (
      <div className="mt-5 border-t border-divider pt-5">
        <div ref={outcomeRef} tabIndex={-1} className="outline-none!">
          {result.ok ? (
            <>
              <p className="font-semibold">{text.complete}</p>
              <p className="tabular-nums">{text.change(formatRupiah(result.change))}</p>
            </>
          ) : (
            <p>{text.soldOut}</p>
          )}
        </div>
        <Link href="/" className="mt-1 inline-flex min-h-11 items-center underline">
          {text.browse}
        </Link>
      </div>
    );
  }

  const isCashWrong = result?.code === "INVALID_INPUT" || result?.code === "INSUFFICIENT_CASH";
  return (
    <form action={submit} className="mt-5 border-t border-divider pt-5">
      <label htmlFor={`${id}-cash`} className="text-sm font-semibold">
        {text.cash}
      </label>
      <div className="mt-1 flex gap-3">
        <input
          ref={inputRef}
          id={`${id}-cash`}
          name="cash"
          inputMode="numeric"
          autoComplete="off"
          value={cash}
          onChange={(event) => setCash(event.target.value)}
          aria-invalid={isCashWrong}
          aria-describedby={result ? `${id}-message` : undefined}
          className="min-h-11 w-full min-w-0 max-w-60 rounded-[10px] border border-input-border bg-surface px-3 text-base tabular-nums aria-invalid:border-danger"
        />
        <button
          disabled={isPending}
          className="min-h-11 shrink-0 cursor-pointer rounded-[10px] border border-accent-border bg-accent px-6 font-semibold text-on-accent transition-colors duration-[120ms] hover:bg-accent-hover active:bg-accent disabled:cursor-default disabled:opacity-60"
        >
          {text.submit}
        </button>
      </div>
      {result && (
        <p id={`${id}-message`} className="mt-2 text-danger">
          {result.message}
        </p>
      )}
    </form>
  );
}
