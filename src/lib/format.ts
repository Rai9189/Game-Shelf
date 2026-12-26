const rupiahFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
  return `Rp${rupiahFormat.format(value)}`;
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
