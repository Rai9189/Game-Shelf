const rupiahFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
  return `Rp${rupiahFormat.format(value)}`;
}

// The store is in Indonesia, so every visitor sees the same local time.
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

/** `28 Dec 2026, 20.15`, with a dot in the time like the amounts in rupiah. */
export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date).replace(":", ".");
}

/**
 * Reads `300000`, `300.000` or `300,000`. Anything else, such as `300.00` or
 * mixed separators, returns null, because guessing the intent could produce
 * the wrong amount.
 */
export function parseRupiah(input: string): number | null {
  const text = input.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+)$/.test(text)) return null;

  const value = Number(text.replace(/[.,]/g, ""));
  return Number.isSafeInteger(value) ? value : null;
}
