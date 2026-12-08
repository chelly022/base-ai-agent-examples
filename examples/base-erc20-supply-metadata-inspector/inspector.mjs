import { formatUnits, isAddress } from "viem";

const erc20Abi = [
  { type: "function", name: "name", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "symbol", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "totalSupply", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
];

export async function inspectToken({ client, address, expectedChainId, network }) {
  if (!client || typeof client.getChainId !== "function" || typeof client.readContract !== "function") {
    throw new Error("A viem-compatible public client is required.");
  }
  if (!address || !isAddress(address)) {
    throw new Error("TOKEN_ADDRESS must be a valid EVM address.");
  }

  const actualChainId = await client.getChainId();
  if (actualChainId !== expectedChainId) {
    throw new Error(`Wrong network: expected chain ID ${expectedChainId}, received ${actualChainId}.`);
  }

  const [name, symbol, decimals, totalSupply] = await Promise.all(
    ["name", "symbol", "decimals", "totalSupply"].map((functionName) =>
      client.readContract({ address, abi: erc20Abi, functionName }),
    ),
  );

  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new Error("Token returned an invalid decimals value.");
  }
  if (typeof totalSupply !== "bigint" || totalSupply < 0n) {
    throw new Error("Token returned an invalid totalSupply value.");
  }

  return {
    status: "ok",
    network,
    chainId: actualChainId,
    tokenAddress: address,
    name,
    symbol,
    decimals,
    totalSupplyRaw: totalSupply.toString(),
    totalSupplyFormatted: formatUnits(totalSupply, decimals),
    readOnly: true,
  };
}
