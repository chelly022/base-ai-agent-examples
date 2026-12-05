#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectStorageSlot } from "./storage.mjs";

const [network = "mainnet", address, slot] = process.argv.slice(2);
const chains = { mainnet: base, sepolia: baseSepolia };

if (!chains[network] || !address || !slot) {
  console.error("Usage: node index.mjs [mainnet|sepolia] 0x<contract-address> 0x<storage-slot>");
  process.exitCode = 1;
} else {
  try {
    const client = createPublicClient({
      chain: chains[network],
      transport: http(process.env.BASE_RPC_URL || undefined)
    });
    const result = await inspectStorageSlot(client, address, slot, network);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
