#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectL1DataFee } from "./fee.mjs";

const [network = "mainnet", serializedTransaction] = process.argv.slice(2);
const chains = { mainnet: base, sepolia: baseSepolia };

if (!chains[network] || !serializedTransaction) {
  console.error("Usage: node index.mjs [mainnet|sepolia] 0x<serialized-transaction-bytes>");
  process.exitCode = 1;
} else {
  try {
    const client = createPublicClient({
      chain: chains[network],
      transport: http(process.env.BASE_RPC_URL || undefined)
    });
    const result = await inspectL1DataFee(client, serializedTransaction, network);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
