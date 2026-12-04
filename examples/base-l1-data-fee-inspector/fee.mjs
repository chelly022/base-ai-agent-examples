const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

export const GAS_PRICE_ORACLE = "0x420000000000000000000000000000000000000F";

export const GAS_PRICE_ORACLE_ABI = [
  {
    type: "function",
    name: "getL1Fee",
    stateMutability: "view",
    inputs: [{ name: "data", type: "bytes" }],
    outputs: [{ name: "fee", type: "uint256" }]
  }
];

function validateSerializedTransaction(value) {
  if (typeof value !== "string" || !/^0x(?:[0-9a-fA-F]{2})+$/.test(value)) {
    throw new TypeError("serializedTransaction must be 0x-prefixed, even-length hex bytes");
  }
}

/** Query the OP Stack Gas Price Oracle for the L1 data fee of serialized transaction bytes. */
export async function inspectL1DataFee(client, serializedTransaction, network = "mainnet") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");
  validateSerializedTransaction(serializedTransaction);

  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const fee = await client.readContract({
    address: GAS_PRICE_ORACLE,
    abi: GAS_PRICE_ORACLE_ABI,
    functionName: "getL1Fee",
    args: [serializedTransaction]
  });

  return {
    network: expected.name,
    chainId: actualChainId,
    oracle: GAS_PRICE_ORACLE,
    serializedTransactionBytes: (serializedTransaction.length - 2) / 2,
    l1DataFeeWei: BigInt(fee).toString(),
    note: "This is an oracle estimate at query time for the supplied bytes, not the complete transaction fee. Execution gas is separate."
  };
}
