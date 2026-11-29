import { createPublicClient, http, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { inspectRuntimeCode } from "./verify-code.mjs";

const network = (process.env.BASE_NETWORK || "mainnet").toLowerCase();
const chain = network === "mainnet" ? base : network === "sepolia" ? baseSepolia : null;
if (!chain) throw new Error('BASE_NETWORK must be "mainnet" or "sepolia"');

const address = process.env.CONTRACT_ADDRESS;
const expectedHash = process.env.EXPECTED_CODE_HASH;
if (!address || !isAddress(address)) {
  throw new Error("Set CONTRACT_ADDRESS to a valid contract address");
}
if (!expectedHash || !/^0x[0-9a-fA-F]{64}$/.test(expectedHash)) {
  throw new Error("Set EXPECTED_CODE_HASH to the expected 32-byte runtime bytecode hash");
}

const client = createPublicClient({
  chain,
  transport: http(process.env.BASE_RPC_URL || undefined),
});
const actualChainId = await client.getChainId();
if (actualChainId !== chain.id) {
  throw new Error(`RPC chain ID mismatch: expected ${chain.id}, received ${actualChainId}`);
}

const code = await client.getCode({ address });
const result = inspectRuntimeCode(code, expectedHash);

console.log(`Network: ${chain.name} (chain ID ${chain.id})`);
console.log(`Contract: ${address}`);
if (!result.deployed) {
  console.log("No contract bytecode found at this address.");
  process.exitCode = 1;
} else {
  console.log(`On-chain runtime code hash: ${result.actualHash}`);
  console.log(`Expected runtime code hash:  ${expectedHash}`);
  console.log(result.matches ? "Result: bytecode hash matches." : "Result: bytecode hash DOES NOT match.");
  if (!result.matches) process.exitCode = 1;
}
console.log("Read-only check only. No transaction was signed or broadcast.");
