import {
  createPublicClient,
  formatEther,
  http,
  isAddress,
  parseEther,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { calculateGasCost } from "./gas.mjs";

const network = (process.env.BASE_NETWORK || "mainnet").toLowerCase();
const chain = network === "mainnet" ? base : network === "sepolia" ? baseSepolia : null;

if (!chain) {
  throw new Error('BASE_NETWORK must be "mainnet" or "sepolia"');
}

const to = process.env.TO_ADDRESS;
const from = process.env.FROM_ADDRESS;
const valueEth = process.env.VALUE_ETH || "0";
const data = process.env.DATA || "0x";
const rpcUrl = process.env.BASE_RPC_URL;

if (!to || !isAddress(to)) {
  throw new Error("Set TO_ADDRESS to a valid destination address");
}
if (from && !isAddress(from)) {
  throw new Error("FROM_ADDRESS must be a valid address when provided");
}
if (!/^\d+(\.\d+)?$/.test(valueEth)) {
  throw new Error("VALUE_ETH must be a non-negative decimal ETH amount");
}
if (!/^0x([0-9a-fA-F]{2})*$/.test(data)) {
  throw new Error("DATA must be 0x-prefixed, even-length hex data");
}

const client = createPublicClient({
  chain,
  transport: http(rpcUrl || undefined),
});

const actualChainId = await client.getChainId();
if (actualChainId !== chain.id) {
  throw new Error(`RPC chain ID mismatch: expected ${chain.id}, received ${actualChainId}`);
}

const request = {
  account: from,
  to,
  value: parseEther(valueEth),
  data,
};

const [gas, gasPrice] = await Promise.all([
  client.estimateGas(request),
  client.getGasPrice(),
]);

const costs = calculateGasCost(gas, gasPrice, 20);

console.log(`Network: ${chain.name} (chain ID ${chain.id})`);
console.log(`Estimated gas: ${gas.toString()}`);
console.log(`Current gas price: ${formatEther(gasPrice)} ETH per gas`);
console.log(`Estimated transaction fee: ${formatEther(costs.estimatedCostWei)} ETH`);
console.log(`Fee with 20% gas buffer: ${formatEther(costs.bufferedCostWei)} ETH`);
console.log("Read-only estimate only. No transaction was signed or broadcast.");
