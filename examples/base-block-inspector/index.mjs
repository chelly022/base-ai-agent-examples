#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectBlock } from "./block.mjs";

const [network = "mainnet", selector = "latest"] = process.argv.slice(2);
const chains = { mainnet: base, sepolia: baseSepolia };

if (!chains[network]) {
  console.error("Usage: node index.mjs [mainnet|sepolia] [latest|block-number]");
  process.exitCode = 1;
} else {
  try {
    const rpcUrl = process.env.BASE_RPC_URL;
    if (rpcUrl && !rpcUrl.startsWith("https://")) {
      throw new Error("BASE_RPC_URL must use HTTPS");
    }
    const client = createPublicClient({
      chain: chains[network],
      transport: http(rpcUrl || undefined)
    });
    const result = await inspectBlock(client, network, selector);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Base block inspection failed:", error.shortMessage ?? error.message);
    process.exitCode = 1;
  }
}
