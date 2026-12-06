import { isAddress } from "viem";

const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

export const ERC1155_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [
      { name: "account", type: "address" },
      { name: "id", type: "uint256" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  },
  {
    type: "function",
    name: "uri",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [{ name: "", type: "string" }]
  }
];

function parseTokenId(tokenId) {
  if (typeof tokenId !== "string" || !/^(?:0|[1-9]\d*|0x[0-9a-fA-F]+)$/.test(tokenId)) {
    throw new TypeError("tokenId must be a non-negative decimal or 0x-prefixed hexadecimal integer");
  }
  return BigInt(tokenId);
}

/** Read an ERC-1155 token balance and its raw metadata URI without signing. */
export async function inspectERC1155Balance(client, contract, account, tokenId, network = "mainnet") {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");
  if (!isAddress(contract)) throw new TypeError("contract must be a valid EVM address");
  if (!isAddress(account)) throw new TypeError("account must be a valid EVM address");

  const id = parseTokenId(tokenId);
  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const [balance, metadataUri] = await Promise.all([
    client.readContract({
      address: contract,
      abi: ERC1155_ABI,
      functionName: "balanceOf",
      args: [account, id]
    }),
    client.readContract({
      address: contract,
      abi: ERC1155_ABI,
      functionName: "uri",
      args: [id]
    })
  ]);

  return {
    network: expected.name,
    chainId: actualChainId,
    contract,
    account,
    tokenId: id.toString(),
    balance: BigInt(balance).toString(),
    metadataUri,
    note: "The metadata URI is returned as provided by the contract; this tool does not fetch or interpret off-chain metadata."
  };
}
