import { createPublicClient, http, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { parseNetwork, parseTokenId } from "./parse.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

const erc721Abi = [
  {
    type: "function",
    name: "ownerOf",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "owner", type: "address" }],
  },
  {
    type: "function",
    name: "tokenURI",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "string" }],
  },
];

async function main() {
  const networkName = parseNetwork(process.env.BASE_NETWORK);
  const contractAddress = process.env.CONTRACT_ADDRESS;
  const tokenId = parseTokenId(process.env.TOKEN_ID);

  if (!contractAddress || !isAddress(contractAddress)) {
    throw new Error("CONTRACT_ADDRESS must be a valid EVM address.");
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

  const [owner, tokenUri] = await Promise.all([
    client.readContract({
      address: contractAddress,
      abi: erc721Abi,
      functionName: "ownerOf",
      args: [tokenId],
    }),
    client.readContract({
      address: contractAddress,
      abi: erc721Abi,
      functionName: "tokenURI",
      args: [tokenId],
    }),
  ]);

  console.log(JSON.stringify({
    status: "ok",
    network: networkName,
    chainId: actualChainId,
    contractAddress,
    tokenId: tokenId.toString(),
    owner,
    tokenURI: tokenUri,
    readOnly: true,
  }, null, 2));
}

main().catch((error) => {
  console.error("Base ERC-721 inspection failed:", error.shortMessage ?? error.message);
  process.exitCode = 1;
});
