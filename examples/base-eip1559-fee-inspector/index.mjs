#!/usr/bin/env node
import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectFees } from "./fees.mjs";

const network = process.argv[2] ?? "mainnet";
const chain = network === "sepolia" ? baseSepolia : base;
const rpcUrl = process.env.BASE_RPC_URL;

if (!["mainnet", "sepolia"].includes(network)) {
  console.error("Usage: node index.mjs [mainnet|sepolia]");
  process.exitCode = 1;
} else {
  try {
    const client = createPublicClient({
      chain,
      transport: http(rpcUrl || undefined)
    });
    console.log(JSON.stringify(await inspectFees(client, network), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
