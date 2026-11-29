export function formatTokenAmount(amount, decimals) {
  if (typeof amount !== "bigint" || amount < 0n) {
    throw new TypeError("amount must be a non-negative bigint");
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new RangeError("decimals must be an integer from 0 to 255");
  }
  if (decimals === 0) return amount.toString();

  const padded = amount.toString().padStart(decimals + 1, "0");
  const whole = padded.slice(0, -decimals);
  const fraction = padded.slice(-decimals).replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
}
