const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

function parseBlockNumber(value) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new TypeError("block number must be non-negative");
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new TypeError("block number must be a non-negative safe integer");
    }
    return BigInt(value);
  }
  if (typeof value === "string" && /^(0x[0-9a-fA-F]+|[0-9]+)$/.test(value)) {
    return BigInt(value);
  }
  throw new TypeError("block number must be a non-negative decimal or 0x-prefixed hex value");
}

function formatGasUtilization(gasUsed, gasLimit) {
  if (gasLimit <= 0n || gasUsed < 0n || gasUsed > gasLimit) {
    throw new Error("RPC returned invalid block gas values");
  }
  const hundredths = (gasUsed * 10000n) / gasLimit;
  return `${hundredths / 100n}.${String(hundredths % 100n).padStart(2, "0")}%`;
}

/** Inspect a Base block using read-only JSON-RPC methods. */
export async function inspectBlock(client, network = "mainnet", selector = "latest") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");

  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const block = selector === "latest"
    ? await client.getBlock({ blockTag: "latest" })
    : await client.getBlock({ blockNumber: parseBlockNumber(selector) });

  if (!block) throw new Error("RPC did not return the requested block");
  if (typeof block.number !== "bigint" || typeof block.timestamp !== "bigint") {
    throw new Error("RPC returned a block with invalid number or timestamp");
  }
  if (!Array.isArray(block.transactions)) {
    throw new Error("RPC returned an invalid transactions field");
  }

  const gasUsed = block.gasUsed;
  const gasLimit = block.gasLimit;
  if (typeof gasUsed !== "bigint" || typeof gasLimit !== "bigint") {
    throw new Error("RPC returned invalid block gas values");
  }

  const timestampSeconds = Number(block.timestamp);
  if (!Number.isSafeInteger(timestampSeconds)) {
    throw new Error("RPC returned a timestamp outside the supported range");
  }

  return {
    network: expected.name,
    chainId: actualChainId,
    blockNumber: block.number.toString(),
    hash: block.hash,
    parentHash: block.parentHash,
    timestamp: block.timestamp.toString(),
    timestampISO: new Date(timestampSeconds * 1000).toISOString(),
    transactionCount: block.transactions.length,
    gasUsed: gasUsed.toString(),
    gasLimit: gasLimit.toString(),
    gasUtilization: formatGasUtilization(gasUsed, gasLimit),
    baseFeePerGas: block.baseFeePerGas === null ? null : block.baseFeePerGas.toString(),
    readOnly: true
  };
}
