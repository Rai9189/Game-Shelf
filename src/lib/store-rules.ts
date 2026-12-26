// All amounts are whole rupiah.

export type PaymentResult = { ok: true; change: number } | { ok: false; shortage: number };

/** Store price: the offer plus 20%, rounded down. */
export function calculateResalePrice(offerPrice: number): number {
  return Math.floor((offerPrice * 12) / 10);
}

export function calculatePayment(price: number, cash: number): PaymentResult {
  return cash >= price
    ? { ok: true, change: cash - price }
    : { ok: false, shortage: price - cash };
}
