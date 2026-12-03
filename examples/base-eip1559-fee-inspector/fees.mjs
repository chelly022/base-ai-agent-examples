const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

function decimal(value) {
  return value === null || value === undefined ? null : BigInt(value).toString();
}

/** Read current Base block and EIP-1559 fee suggestions from an injected viem client. */
export async function inspectFees(client, network = "mainnet") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");

  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const [block, fees] = await Promise.all([
    client.getBlock({ blockTag: "latest" }),
    client.estimateFeesPerGas()
  ]);

  return {
    network: expected.name,
    chainId: actualChainId,
    blockNumber: decimal(block.number),
    baseFeePerGasWei: decimal(block.baseFeePerGas),
    maxFeePerGasWei: decimal(fees.maxFeePerGas),
    maxPriorityFeePerGasWei: decimal(fees.maxPriorityFeePerGas),
    note: "Fee suggestions are estimates from this RPC at query time, not guaranteed transaction costs. They exclude any wallet-specific or application-specific decisions."
  };
}
