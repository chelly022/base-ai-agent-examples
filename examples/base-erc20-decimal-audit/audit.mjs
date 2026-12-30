const UINT256_MAX = (1n << 256n) - 1n;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

export function auditTokenMetadata({ address, name, symbol, decimals, totalSupply }) {
  const errors = [];
  const warnings = [];
  if (typeof address !== "string" || !ADDRESS.test(address)) errors.push("Token address must be a 20-byte 0x-prefixed hex address.");
  if (typeof name !== "string" || !name.trim()) warnings.push("Token name is missing or blank.");
  if (typeof symbol !== "string" || !symbol.trim()) warnings.push("Token symbol is missing or blank.");
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) errors.push("Decimals must be an integer from 0 through 255.");
  let supply;
  try {
    if (typeof totalSupply !== "string" && typeof totalSupply !== "bigint") throw new Error();
    const s = BigInt(totalSupply);
    if (s < 0n || s > UINT256_MAX) throw new Error();
    supply = s.toString();
  } catch {
    errors.push("Total supply must be a non-negative uint256 integer string or bigint.");
  }
  if (typeof decimals === "number" && Number.isInteger(decimals) && decimals >= 0 && decimals <= 255 && supply !== undefined) {
    const whole = BigInt(supply) / (10n ** BigInt(decimals));
    const remainder = BigInt(supply) % (10n ** BigInt(decimals));
    return { errors, warnings, normalized: { address, name: typeof name === "string" ? name.trim() : "", symbol: typeof symbol === "string" ? symbol.trim() : "", decimals, rawTotalSupply: supply, wholeTokenUnits: whole.toString(), fractionalBaseUnits: remainder.toString() } };
  }
  return { errors, warnings, normalized: null };
}

export function formatRawAmount(raw, decimals) {
  if (!/^(0|[1-9][0-9]*)$/.test(String(raw))) throw new TypeError("raw amount must be a non-negative integer string");
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw new RangeError("decimals must be 0..255");
  const n = BigInt(raw), scale = 10n ** BigInt(decimals);
  const whole = n / scale, fraction = (n % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}
