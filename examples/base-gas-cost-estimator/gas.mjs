export function calculateGasCost(gas, gasPrice, bufferPercent = 20) {
  if (typeof gas !== "bigint" || gas <= 0n) {
    throw new TypeError("gas must be a positive bigint");
  }
  if (typeof gasPrice !== "bigint" || gasPrice < 0n) {
    throw new TypeError("gasPrice must be a non-negative bigint");
  }
  if (!Number.isInteger(bufferPercent) || bufferPercent < 0 || bufferPercent > 100) {
    throw new RangeError("bufferPercent must be an integer from 0 to 100");
  }

  const estimatedCostWei = gas * gasPrice;
  const bufferedGas = (gas * BigInt(100 + bufferPercent) + 99n) / 100n;
  return {
    estimatedCostWei,
    bufferedCostWei: bufferedGas * gasPrice,
    bufferedGas,
  };
}
