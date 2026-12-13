import {
  createPublicClient,
  http,
  isAddress,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { formatTokenAmount } from "./format.mjs";

const network = (process.env.BASE_NETWORK || "mainnet").toLowerCase();
const chain = network === "mainnet" ? base : network === "sepolia" ? baseSepolia : null;

if (!chain) {
  throw new Error('BASE_NETWORK must be "mainnet" or "sepolia"');
}

const tokenAddress = process.env.TOKEN_ADDRESS;
const holderAddress = process.env.HOLDER_ADDRESS;
if (!tokenAddress || !isAddress(tokenAddress)) {
  throw new Error("Set TOKEN_ADDRESS to a valid ERC-20 contract address");
}
if (!holderAddress || !isAddress(holderAddress)) {
  throw new Error("Set HOLDER_ADDRESS to a valid wallet address");
}

const client = createPublicClient({
  chain,
  transport: http(process.env.BASE_RPC_URL || undefined),
});

const actualChainId = await client.getChainId();
if (actualChainId !== chain.id) {
  throw new Error(`RPC chain ID mismatch: expected ${chain.id}, received ${actualChainId}`);
}

const erc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "decimals",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint8" }],
  },
  {
    type: "function",
    name: "symbol",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
];

const [balance, decimals, symbol] = await Promise.all([
  client.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [holderAddress],
  }),
  client.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "decimals",
  }),
  client.readContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "symbol",
  }),
]);

console.log(`Network: ${chain.name} (chain ID ${chain.id})`);
console.log(`Token: ${symbol} (${tokenAddress})`);
console.log(`Holder: ${holderAddress}`);
console.log(`Balance: ${formatTokenAmount(balance, decimals)} ${symbol}`);
console.log("Read-only query. No wallet connection, signing, or transaction broadcast was used.");
