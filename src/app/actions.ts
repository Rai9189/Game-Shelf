"use server";

import { buyGame as buyFromStore, type PurchaseResult } from "@/db/buy-game";
import { db } from "@/db/store";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";
import { buyGameSchema } from "@/lib/validation";

type Refusal = Extract<PurchaseResult, { ok: false }>;

export type BuyResult =
  | { ok: true; change: number }
  | { ok: false; code: "INVALID_INPUT" | "UNEXPECTED" | Refusal["code"]; message: string };

const text = messages.buy;

export async function buyGame(input: {
  gameId: string;
  cash: string;
  expectedPrice: string;
}): Promise<BuyResult> {
  const parsed = buyGameSchema.safeParse(input);
  if (!parsed.success) {
    // Only the cash is typed by the visitor. Other problems are not theirs to fix.
    const cashIssue = parsed.error.issues.find((issue) => issue.path[0] === "cash");
    return cashIssue
      ? { ok: false, code: "INVALID_INPUT", message: cashIssue.message }
      : { ok: false, code: "UNEXPECTED", message: text.unexpected };
  }

  let result: PurchaseResult;
  try {
    result = await buyFromStore(db, parsed.data);
  } catch (error) {
    console.error(error);
    return { ok: false, code: "UNEXPECTED", message: text.unexpected };
  }

  return result.ok
    ? { ok: true, change: result.change }
    : { ok: false, code: result.code, message: explain(result) };
}

function explain(refusal: Refusal): string {
  switch (refusal.code) {
    case "INSUFFICIENT_CASH":
      return text.shortage(formatRupiah(refusal.shortage));
    case "PRICE_CHANGED":
      return text.priceChanged(formatRupiah(refusal.price));
    case "OUT_OF_STOCK":
      return text.soldOut;
    case "NOT_FOUND":
      return messages.notFound.description;
  }
}
