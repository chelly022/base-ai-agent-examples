import { formatUnits, parseUnits } from "viem";

const NETWORKS = {
  mainnet: { chainId: 8453, name: "Base Mainnet" },
  sepolia: { chainId: 84532, name: "Base Sepolia" }
};

export const ERC4626_ABI = [
  { type: "function", name: "asset", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] },
  { type: "function", name: "totalAssets", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "totalSupply", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "convertToAssets", stateMutability: "view", inputs: [{ name: "shares", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "convertToShares", stateMutability: "view", inputs: [{ name: "assets", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] },
  { type: "function", name: "previewDeposit", stateMutability: "view", inputs: [{ name: "assets", type: "uint256" }], outputs: [{ name: "", type: "uint256" }] }
];

const ERC20_DECIMALS_ABI = [
  { type: "function", name: "decimals", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] }
];

function validateAddress(value, name) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(value)) {
    throw new TypeError(`${name} must be a valid 0x-prefixed 20-byte address`);
  }
}

function validateDecimals(value, name) {
  const decimals = Number(value);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new TypeError(`${name} must be an integer from 0 to 255`);
  }
  return decimals;
}

/** Read ERC-4626 accounting data and an optional deposit preview without signing or sending transactions. */
export async function inspectVault(client, vaultAddress, network = "mainnet", depositAmount) {
  const expected = NETWORKS[network];
  if (!expected) throw new TypeError("network must be mainnet or sepolia");
  validateAddress(vaultAddress, "vaultAddress");

  const actualChainId = await client.getChainId();
  if (actualChainId !== expected.chainId) {
    throw new Error(`RPC chain ID mismatch: expected ${expected.chainId}, received ${actualChainId}`);
  }

  const [assetAddress, shareDecimalsRaw, totalAssetsRaw, totalSupplyRaw] = await Promise.all([
    client.readContract({ address: vaultAddress, abi: ERC4626_ABI, functionName: "asset" }),
    client.readContract({ address: vaultAddress, abi: ERC4626_ABI, functionName: "decimals" }),
    client.readContract({ address: vaultAddress, abi: ERC4626_ABI, functionName: "totalAssets" }),
    client.readContract({ address: vaultAddress, abi: ERC4626_ABI, functionName: "totalSupply" })
  ]);
  validateAddress(assetAddress, "vault asset address");

  const [shareDecimals, assetDecimalsRaw] = await Promise.all([
    Promise.resolve(validateDecimals(shareDecimalsRaw, "vault share decimals")),
    client.readContract({ address: assetAddress, abi: ERC20_DECIMALS_ABI, functionName: "decimals" })
  ]);
  const assetDecimals = validateDecimals(assetDecimalsRaw, "underlying asset decimals");
  const totalAssets = BigInt(totalAssetsRaw);
  const totalSupply = BigInt(totalSupplyRaw);

  const [oneShareInAssets, oneAssetInShares] = await Promise.all([
    client.readContract({
      address: vaultAddress,
      abi: ERC4626_ABI,
      functionName: "convertToAssets",
      args: [10n ** BigInt(shareDecimals)]
    }),
    client.readContract({
      address: vaultAddress,
      abi: ERC4626_ABI,
      functionName: "convertToShares",
      args: [10n ** BigInt(assetDecimals)]
    })
  ]);

  const result = {
    network: expected.name,
    chainId: actualChainId,
    vault: vaultAddress,
    asset: assetAddress,
    shareDecimals,
    assetDecimals,
    totalAssetsRaw: totalAssets.toString(),
    totalAssets: formatUnits(totalAssets, assetDecimals),
    totalSupplyRaw: totalSupply.toString(),
    totalSupply: formatUnits(totalSupply, shareDecimals),
    assetsPerShare: formatUnits(BigInt(oneShareInAssets), assetDecimals),
    sharesPerAsset: formatUnits(BigInt(oneAssetInShares), shareDecimals)
  };

  if (depositAmount !== undefined) {
    if (typeof depositAmount !== "string" || depositAmount.trim() === "") {
      throw new TypeError("depositAmount must be a non-empty decimal string");
    }
    const assets = parseUnits(depositAmount, assetDecimals);
    const previewShares = await client.readContract({
      address: vaultAddress,
      abi: ERC4626_ABI,
      functionName: "previewDeposit",
      args: [assets]
    });
    result.depositPreview = {
      assets: depositAmount,
      estimatedSharesRaw: BigInt(previewShares).toString(),
      estimatedShares: formatUnits(BigInt(previewShares), shareDecimals),
      note: "previewDeposit is a view-based estimate at query time; actual execution may differ."
    };
  }

  result.note = "Read-only ERC-4626 views. Values can change between calls and do not guarantee a future deposit or redemption outcome.";
  return result;
}
