export function parseNetwork(value = "base-sepolia") {
  if (value !== "base" && value !== "base-sepolia") {
    throw new Error('BASE_NETWORK must be "base" or "base-sepolia".');
  }

  return value;
}

export function parseTransactionHash(value) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(value)) {
    throw new Error("TX_HASH must be a 32-byte transaction hash beginning with 0x.");
  }

  return value;
}

export function summarizeReceipt(receipt, latestBlockNumber) {
  const confirmations =
    latestBlockNumber >= receipt.blockNumber
      ? latestBlockNumber - receipt.blockNumber + 1n
      : 0n;

  const executionFeeWei = receipt.gasUsed * receipt.effectiveGasPrice;

  return {
    transactionHash: receipt.transactionHash,
    status: receipt.status,
    blockNumber: receipt.blockNumber.toString(),
    confirmations: confirmations.toString(),
    from: receipt.from,
    to: receipt.to,
    contractAddress: receipt.contractAddress,
    gasUsed: receipt.gasUsed.toString(),
    effectiveGasPriceWei: receipt.effectiveGasPrice.toString(),
    executionFeeWei: executionFeeWei.toString(),
    logCount: receipt.logs.length,
  };
}
