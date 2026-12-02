import { createPublicClient, http, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { formatAllowance, parseNetwork } from "./allowance.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

const erc20Abi = [
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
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

async function main() {
  const networkName = parseNetwork(process.env.BASE_NETWORK);
  const tokenAddress = process.env.TOKEN_ADDRESS;
  const ownerAddress = process.env.OWNER_ADDRESS;
  const spenderAddress = process.env.SPENDER_ADDRESS;

  for (const [label, address] of [
    ["TOKEN_ADDRESS", tokenAddress],
    ["OWNER_ADDRESS", ownerAddress],
    ["SPENDER_ADDRESS", spenderAddress],
  ]) {
    if (!address || !isAddress(address)) {
      throw new Error(`${label} must be a valid EVM address.`);
    }
  }

  const network = networks[networkName];
  const rpcUrl = process.env.BASE_RPC_URL ?? network.rpcUrl;
  if (!rpcUrl.startsWith("https://")) {
    throw new Error("BASE_RPC_URL must use HTTPS.");
  }

  const client = createPublicClient({
    chain: network.chain,
    transport: http(rpcUrl),
  });

  const actualChainId = await client.getChainId();
  if (actualChainId !== network.chain.id) {
    throw new Error(
      `Wrong network: expected chain ID ${network.chain.id}, received ${actualChainId}.`,
    );
  }

  const [rawAllowance, decimals, symbol] = await Promise.all([
    client.readContract({
      address: tokenAddress,
      abi: erc20Abi,
      functionName: "allowance",
      args: [ownerAddress, spenderAddress],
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

  console.log(JSON.stringify({
    status: "ok",
    network: networkName,
    chainId: actualChainId,
    tokenAddress,
    tokenSymbol: symbol,
    ownerAddress,
    spenderAddress,
    allowanceRaw: rawAllowance.toString(),
    allowance: formatAllowance(rawAllowance, decimals),
    decimals,
    readOnly: true,
  }, null, 2));
}

main().catch((error) => {
  console.error("Base ERC-20 allowance inspection failed:", error.shortMessage ?? error.message);
  process.exitCode = 1;
});
