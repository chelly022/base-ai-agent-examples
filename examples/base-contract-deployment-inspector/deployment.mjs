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

export function summarizeDeployment({ transaction, receipt, runtimeBytecode }) {
  if (transaction.to !== null) {
    throw new Error("The supplied transaction is not a contract-creation transaction.");
  }
  if (receipt.status !== "success") {
    throw new Error("Contract deployment transaction did not succeed.");
  }
  if (!receipt.contractAddress) {
    throw new Error("Successful creation receipt has no contract address.");
  }
  if (typeof runtimeBytecode !== "string" || !/^0x(?:[0-9a-fA-F]{2})+$/.test(runtimeBytecode)) {
    throw new Error("Deployed runtime bytecode is empty or malformed.");
  }

  const byteLength = (runtimeBytecode.length - 2) / 2;
  return {
    transactionHash: receipt.transactionHash,
    status: receipt.status,
    blockNumber: receipt.blockNumber.toString(),
    creator: transaction.from,
    contractAddress: receipt.contractAddress,
    gasUsed: receipt.gasUsed.toString(),
    effectiveGasPriceWei: receipt.effectiveGasPrice.toString(),
    executionFeeWei: (receipt.gasUsed * receipt.effectiveGasPrice).toString(),
    runtimeBytecodeBytes: byteLength,
  };
}
