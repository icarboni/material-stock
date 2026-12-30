/** Rounds to whole cents, correcting for binary floating point (1.005 → 1.01). */
export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON * Math.sign(amount)) * 100) / 100;
}

/** Sums exact amounts and rounds once, so rounding errors do not accumulate. */
export function sumMoney(amounts: number[]): number {
  return roundMoney(amounts.reduce((total, amount) => total + amount, 0));
}
