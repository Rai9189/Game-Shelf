"use server";

import { buyGame as buyFromStore, type PurchaseResult } from "@/db/buy-game";
import { findGame } from "@/db/queries";
import { sellGame as sellToStore, type Sale } from "@/db/sell-game";
import { db } from "@/db/store";
import { formatRupiah } from "@/lib/format";
import { messages } from "@/lib/messages";
import { calculateResalePrice } from "@/lib/store-rules";
import { buyGameSchema, sellGameSchema } from "@/lib/validation";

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

export type SaleInput = Record<keyof typeof sellGameSchema.shape, string>;

type SaleRefusal = { ok: false; errors: Partial<SaleInput>; message?: string };

/** What the store will record. A known game keeps its own details and price. */
export type SalePreview = Sale & { storePrice: number; isKnown: boolean };

const unexpectedSale: SaleRefusal = {
  ok: false,
  errors: {},
  message: messages.sell.unexpected,
};

/** Only reads data, so the visitor can check the sale before confirming it. */
export async function previewSale(
  input: SaleInput,
): Promise<{ ok: true; preview: SalePreview } | SaleRefusal> {
  const parsed = parseSale(input);
  if (!parsed.ok) return parsed;
  const { sale } = parsed;
  try {
    const known = await findGame(db, sale);
    const game = known ?? sale;
    return {
      ok: true,
      preview: {
        title: game.title,
        console: game.console,
        genre: game.genre,
        publisher: game.publisher,
        releaseYear: game.releaseYear,
        offerPrice: sale.offerPrice,
        storePrice: known?.price ?? calculateResalePrice(sale.offerPrice),
        isKnown: Boolean(known),
      },
    };
  } catch (error) {
    console.error(error);
    return unexpectedSale;
  }
}

export async function sellGame(
  input: SaleInput,
): Promise<{ ok: true; gameId: number; amount: number } | SaleRefusal> {
  const parsed = parseSale(input);
  if (!parsed.ok) return parsed;
  try {
    const { gameId } = await sellToStore(db, parsed.sale);
    return { ok: true, gameId, amount: parsed.sale.offerPrice };
  } catch (error) {
    console.error(error);
    return unexpectedSale;
  }
}

function parseSale(input: SaleInput): { ok: true; sale: Sale } | SaleRefusal {
  const parsed = sellGameSchema.safeParse(input);
  if (parsed.success) return { ok: true, sale: parsed.data };

  const errors: Partial<SaleInput> = {};
  for (const { path, message } of parsed.error.issues) {
    errors[path[0] as keyof SaleInput] ??= message;
  }
  return { ok: false, errors };
}
