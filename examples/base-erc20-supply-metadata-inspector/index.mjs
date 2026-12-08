import { createPublicClient, http, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectToken } from "./inspector.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

async function main() {
  const networkName = process.env.BASE_NETWORK ?? "base-sepolia";
  const network = networks[networkName];
  if (!network) throw new Error("BASE_NETWORK must be base or base-sepolia.");

  const address = process.env.TOKEN_ADDRESS;
  if (!address || !isAddress(address)) {
    throw new Error("TOKEN_ADDRESS must be a valid EVM address.");
  }

  const rpcUrl = process.env.BASE_RPC_URL ?? network.rpcUrl;
  if (!rpcUrl.startsWith("https://")) {
    throw new Error("BASE_RPC_URL must use HTTPS.");
  }

  const client = createPublicClient({ chain: network.chain, transport: http(rpcUrl) });
  const result = await inspectToken({
    client,
    address,
    expectedChainId: network.chain.id,
    network: networkName,
  });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error("Base ERC-20 supply inspection failed:", error.shortMessage ?? error.message);
  process.exitCode = 1;
});
