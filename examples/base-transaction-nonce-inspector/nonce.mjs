const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

function validateAddress(address) {
  if (typeof address !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new TypeError("address must be a 20-byte 0x-prefixed hex address");
  }
}

/** Compare confirmed and pending account nonces using read-only RPC calls. */
export async function inspectTransactionNonces(client, address, network = "mainnet") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");
  validateAddress(address);

  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const [latestNonce, pendingNonce] = await Promise.all([
    client.getTransactionCount({ address, blockTag: "latest" }),
    client.getTransactionCount({ address, blockTag: "pending" })
  ]);

  for (const [label, nonce] of [["latest", latestNonce], ["pending", pendingNonce]]) {
    if (!Number.isSafeInteger(nonce) || nonce < 0) {
      throw new Error(`RPC returned an invalid ${label} nonce`);
    }
  }

  return {
    network: expected.name,
    chainId: actualChainId,
    address,
    latestNonce,
    pendingNonce,
    pendingNonceDelta: pendingNonce - latestNonce,
    note: "The delta compares the provider's pending and latest nonce views. It is not a guaranteed count of individual mempool transactions; pending-state visibility varies by RPC provider."
  };
}
