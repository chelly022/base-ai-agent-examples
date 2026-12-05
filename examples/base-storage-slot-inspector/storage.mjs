const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

function normalizeSlot(slot) {
  if (typeof slot !== "string" || !/^0x[0-9a-fA-F]{1,64}$/.test(slot)) {
    throw new TypeError("slot must be a 0x-prefixed hex value of 1 to 64 nibbles");
  }
  return `0x${slot.slice(2).padStart(64, "0")}`;
}

/** Read one 32-byte EVM storage slot after checking the RPC network. */
export async function inspectStorageSlot(client, address, slot, network = "mainnet") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");
  if (typeof address !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
    throw new TypeError("address must be a 20-byte 0x-prefixed hex address");
  }
  const normalizedSlot = normalizeSlot(slot);
  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const value = await client.getStorageAt({
    address,
    slot: normalizedSlot,
    blockTag: "latest"
  });

  return {
    network: expected.name,
    chainId: actualChainId,
    address,
    slot: normalizedSlot,
    value,
    blockTag: "latest",
    note: "Raw 32-byte storage value only. Decoding it requires the contract's storage layout; proxy and packed variables may need additional interpretation."
  };
}
