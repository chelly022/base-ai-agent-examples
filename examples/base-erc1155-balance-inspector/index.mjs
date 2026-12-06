#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectERC1155Balance } from "./inspect.mjs";

const [network = "mainnet", contract, account, tokenId] = process.argv.slice(2);
const chains = { mainnet: base, sepolia: baseSepolia };

if (!chains[network] || !contract || !account || tokenId === undefined) {
  console.error("Usage: node index.mjs [mainnet|sepolia] <contract> <account> <token-id>");
  process.exitCode = 1;
} else {
  try {
    const client = createPublicClient({
      chain: chains[network],
      transport: http(process.env.BASE_RPC_URL || undefined)
    });
    const result = await inspectERC1155Balance(client, contract, account, tokenId, network);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
