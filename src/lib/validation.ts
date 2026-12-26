import { z } from "zod";
import { CONSOLES, GENRES, MAX_CASH, MAX_OFFER_PRICE, MIN_RELEASE_YEAR } from "./constants";
import { formatRupiah, parseRupiah } from "./format";

const AMOUNT_MESSAGE = "Masukkan nominal, misalnya 300.000.";

function rupiahField(max: number) {
  return z.string({ error: AMOUNT_MESSAGE }).transform((input, ctx) => {
    const value = parseRupiah(input);
    if (value !== null && value > 0 && value <= max) return value;

    const isTooLarge = value !== null && value > max;
    ctx.addIssue({
      code: "custom",
      message: isTooLarge ? `Nominal maksimal ${formatRupiah(max)}.` : AMOUNT_MESSAGE,
    });
    return z.NEVER;
  });
}

function textField(label: string) {
  return z
    .string({ error: `${label} wajib diisi.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(100, `${label} maksimal 100 karakter.`);
}

const releaseYearField = z.string({ error: "Tahun rilis wajib diisi." }).transform((input, ctx) => {
  const maxYear = new Date().getFullYear() + 1;
  const text = input.trim();
  const year = Number(text);
  if (/^\d{4}$/.test(text) && year >= MIN_RELEASE_YEAR && year <= maxYear) return year;

  ctx.addIssue({
    code: "custom",
    message: `Masukkan tahun antara ${MIN_RELEASE_YEAR} dan ${maxYear}.`,
  });
  return z.NEVER;
});

export const buyGameSchema = z.object({
  gameId: z
    .string()
    .regex(/^[1-9]\d{0,14}$/)
    .transform(Number),
  cash: rupiahField(MAX_CASH),
  expectedPrice: rupiahField(Number.MAX_SAFE_INTEGER),
});

export const sellGameSchema = z.object({
  title: textField("Judul"),
  console: z.enum(CONSOLES, { error: "Pilih konsol." }),
  genre: z.enum(GENRES, { error: "Pilih genre." }),
  publisher: textField("Publisher"),
  releaseYear: releaseYearField,
  offerPrice: rupiahField(MAX_OFFER_PRICE),
});
