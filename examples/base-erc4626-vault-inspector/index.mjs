import { createPublicClient, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectVault } from "./vault.mjs";

const [vaultAddress, network = "mainnet", depositAmount] = process.argv.slice(2);
if (!vaultAddress) {
  console.error("Usage: node index.mjs <vault-address> [mainnet|sepolia] [deposit-amount]");
  process.exitCode = 1;
} else {
  const isSepolia = network === "sepolia";
  if (!isSepolia && network !== "mainnet") {
    throw new TypeError("network must be mainnet or sepolia");
  }
  const chain = isSepolia ? baseSepolia : base;
  const rpcUrl = process.env[isSepolia ? "BASE_SEPOLIA_RPC_URL" : "BASE_MAINNET_RPC_URL"]
    || (isSepolia ? "https://sepolia.base.org" : "https://mainnet.base.org");
  const client = createPublicClient({ chain, transport: http(rpcUrl) });
  const result = await inspectVault(client, vaultAddress, network, depositAmount);
  console.log(JSON.stringify(result, null, 2));
}
