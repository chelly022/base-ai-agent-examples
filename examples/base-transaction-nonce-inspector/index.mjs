#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectTransactionNonces } from "./nonce.mjs";

const [network = "mainnet", address] = process.argv.slice(2);
const chains = { mainnet: base, sepolia: baseSepolia };

if (!chains[network] || !address) {
  console.error("Usage: node index.mjs [mainnet|sepolia] 0x<account-address>");
  process.exitCode = 1;
} else {
  try {
    const client = createPublicClient({
      chain: chains[network],
      transport: http(process.env.BASE_RPC_URL || undefined)
    });
    const result = await inspectTransactionNonces(client, address, network);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
