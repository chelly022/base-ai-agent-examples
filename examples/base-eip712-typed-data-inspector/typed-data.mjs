import { hashTypedData } from "viem";

const BASE_NETWORKS = new Map([
  [8453, "Base Mainnet"],
  [84532, "Base Sepolia"]
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Validate and hash chain-bound EIP-712 typed data intended for Base.
 * This is an offline inspection helper; it never requests a wallet signature.
 */
export function inspectTypedData(typedData) {
  if (!isRecord(typedData)) {
    throw new Error("typed data must be a JSON object");
  }
  const { domain, types, primaryType, message } = typedData;
  if (!isRecord(domain)) {
    throw new Error("domain must be an object");
  }
  if (!Number.isSafeInteger(domain.chainId) || !BASE_NETWORKS.has(domain.chainId)) {
    throw new Error("domain.chainId must be 8453 (Base Mainnet) or 84532 (Base Sepolia)");
  }
  if (!isRecord(types) || Object.keys(types).length === 0) {
    throw new Error("types must be a non-empty object");
  }
  if (typeof primaryType !== "string" || primaryType.length === 0 || !Object.hasOwn(types, primaryType)) {
    throw new Error("primaryType must name a type declared in types");
  }
  if (!isRecord(message)) {
    throw new Error("message must be an object");
  }

  let digest;
  try {
    digest = hashTypedData({ domain, types, primaryType, message });
  } catch (error) {
    throw new Error(`unable to hash EIP-712 data: ${error.message}`);
  }

  return {
    network: BASE_NETWORKS.get(domain.chainId),
    chainId: domain.chainId,
    primaryType,
    digest
  };
}
