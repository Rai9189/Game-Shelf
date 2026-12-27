import { z } from "zod";
import { CONSOLES, GENRES, MAX_CASH, MAX_OFFER_PRICE, MIN_RELEASE_YEAR } from "./constants";
import { formatRupiah, parseRupiah } from "./format";
import { messages } from "./messages";

const text = messages.validation;

function rupiahField(max: number) {
  return z.string({ error: text.amount }).transform((input, ctx) => {
    const value = parseRupiah(input);
    if (value !== null && value > 0 && value <= max) return value;

    const isTooLarge = value !== null && value > max;
    ctx.addIssue({
      code: "custom",
      message: isTooLarge ? text.amountTooLarge(formatRupiah(max)) : text.amount,
    });
    return z.NEVER;
  });
}

function textField(required: string, tooLong: string) {
  return z.string({ error: required }).trim().min(1, required).max(100, tooLong);
}

const releaseYearField = z.preprocess((input) => input ?? "", z.string()).transform((input, ctx) => {
  const maxYear = new Date().getFullYear() + 1;
  const digits = input.trim();
  const year = Number(digits);
  if (/^\d{4}$/.test(digits) && year >= MIN_RELEASE_YEAR && year <= maxYear) return year;

  ctx.addIssue({
    code: "custom",
    message: text.releaseYear(MIN_RELEASE_YEAR, maxYear),
  });
  return z.NEVER;
});

export const gameIdField = z
  .string()
  .regex(/^[1-9]\d{0,14}$/)
  .transform(Number);

export const buyGameSchema = z.object({
  gameId: gameIdField,
  cash: rupiahField(MAX_CASH),
  expectedPrice: rupiahField(Number.MAX_SAFE_INTEGER),
});

export const sellGameSchema = z.object({
  title: textField(text.titleRequired, text.titleTooLong),
  console: z.enum(CONSOLES, { error: text.console }),
  genre: z.enum(GENRES, { error: text.genre }),
  publisher: textField(text.publisherRequired, text.publisherTooLong),
  releaseYear: releaseYearField,
  offerPrice: rupiahField(MAX_OFFER_PRICE),
});
