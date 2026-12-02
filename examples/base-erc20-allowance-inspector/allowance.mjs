import { formatUnits } from "viem";

export function parseNetwork(value = "base") {
  const network = value.trim().toLowerCase();
  if (network !== "base" && network !== "base-sepolia") {
    throw new Error('BASE_NETWORK must be "base" or "base-sepolia".');
  }
  return network;
}

export function parseAddress(value, label) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(value)) {
    throw new Error(`${label} must be a valid 20-byte EVM address.`);
  }
  return value;
}

export function formatAllowance(amount, decimals) {
  if (typeof amount !== "bigint" || amount < 0n) {
    throw new Error("Allowance amount must be a non-negative bigint.");
  }
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new Error("Token decimals must be an integer from 0 to 255.");
  }
  return formatUnits(amount, decimals);
}
