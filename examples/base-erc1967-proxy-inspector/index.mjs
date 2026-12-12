import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import {
  ERC1967_SLOTS,
  parseContractAddress,
  parseNetwork,
  summarizeProxySlots,
} from "./proxy.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

export async function inspectProxy({
  contractAddress,
  networkName = "base-sepolia",
  rpcUrl,
}) {
  const network = networks[parseNetwork(networkName)];
  const address = parseContractAddress(contractAddress);
  const endpoint = rpcUrl ?? network.rpcUrl;

  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    throw new Error("BASE_RPC_URL must use HTTPS.");
  }

  const client = createPublicClient({
    chain: network.chain,
    transport: http(endpoint),
  });

  const chainId = await client.getChainId();
  if (chainId !== network.chain.id) {
    throw new Error(
      `Wrong network: expected chain ID ${network.chain.id}, received ${chainId}.`
    );
  }

  const [implementation, admin, beacon] = await Promise.all([
    client.getStorageAt({ address, slot: ERC1967_SLOTS.implementation }),
    client.getStorageAt({ address, slot: ERC1967_SLOTS.admin }),
    client.getStorageAt({ address, slot: ERC1967_SLOTS.beacon }),
  ]);

  if (!implementation || !admin || !beacon) {
    throw new Error("RPC returned an empty value for an ERC-1967 storage slot.");
  }

  return {
    network: networkName,
    chainId,
    contractAddress: address,
    ...summarizeProxySlots({ implementation, admin, beacon }),
    rawSlots: { implementation, admin, beacon },
    readOnly: true,
  };
}

async function main() {
  const networkName = parseNetwork(process.env.BASE_NETWORK ?? "base-sepolia");
  const contractAddress = parseContractAddress(process.env.CONTRACT_ADDRESS);
  const result = await inspectProxy({
    contractAddress,
    networkName,
    rpcUrl: process.env.BASE_RPC_URL,
  });
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], "file:").href) {
  main().catch((error) => {
    console.error("Base ERC-1967 proxy inspection failed:", error.message);
    process.exitCode = 1;
  });
}
