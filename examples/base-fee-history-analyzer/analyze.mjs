export function analyzeFeeHistory(result) {
  if (!result || !Array.isArray(result.baseFeePerGas) || !Array.isArray(result.gasUsedRatio)) {
    throw new TypeError("Invalid eth_feeHistory response");
  }
  if (result.baseFeePerGas.length !== result.gasUsedRatio.length + 1 || result.gasUsedRatio.length === 0) {
    throw new RangeError("Fee history must contain one more base fee than gas-used ratios");
  }
  const fees = result.baseFeePerGas.map(value => BigInt(value));
  const ratios = result.gasUsedRatio.map(Number);
  if (ratios.some(value => !Number.isFinite(value) || value < 0 || value > 1)) {
    throw new TypeError("gasUsedRatio values must be between 0 and 1");
  }
  const rewards = (result.reward ?? []).map(row => {
    if (!Array.isArray(row)) throw new TypeError("Invalid reward percentile row");
    return row.map(value => BigInt(value));
  });
  const flatten = rewards.flat();
  const averageBaseFee = fees.slice(0, -1).reduce((sum, value) => sum + value, 0n) / BigInt(ratios.length);
  const averageUtilization = ratios.reduce((sum, value) => sum + value, 0) / ratios.length;
  const averagePriorityFee = flatten.length ? flatten.reduce((sum, value) => sum + value, 0n) / BigInt(flatten.length) : null;
  return {
    blockCount: ratios.length,
    oldestBlock: result.oldestBlock ? BigInt(result.oldestBlock).toString() : null,
    averageBaseFeeWei: averageBaseFee.toString(),
    lowestBaseFeeWei: fees.slice(0, -1).reduce((a, b) => a < b ? a : b).toString(),
    highestBaseFeeWei: fees.slice(0, -1).reduce((a, b) => a > b ? a : b).toString(),
    averageGasUtilizationPercent: Number((averageUtilization * 100).toFixed(2)),
    averagePriorityFeeWei: averagePriorityFee?.toString() ?? null,
    baseFeeNextBlockWei: fees.at(-1).toString()
  };
}
