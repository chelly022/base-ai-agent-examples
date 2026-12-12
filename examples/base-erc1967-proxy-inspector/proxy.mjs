import { getAddress, isAddress, keccak256, stringToHex } from "viem";

const SLOT_LABELS = {
  implementation: "eip1967.proxy.implementation",
  admin: "eip1967.proxy.admin",
  beacon: "eip1967.proxy.beacon",
};

export function deriveErc1967Slot(label) {
  if (typeof label !== "string" || label.length === 0) {
    throw new Error("Slot label must be a non-empty string.");
  }

  const hash = keccak256(stringToHex(label));
  const slot = BigInt(hash) - 1n;
  return `0x${slot.toString(16).padStart(64, "0")}`;
}

export const ERC1967_SLOTS = Object.freeze(
  Object.fromEntries(
    Object.entries(SLOT_LABELS).map(([name, label]) => [
      name,
      deriveErc1967Slot(label),
    ])
  )
);

export function parseNetwork(value = "base-sepolia") {
  if (value !== "base" && value !== "base-sepolia") {
    throw new Error('BASE_NETWORK must be "base" or "base-sepolia".');
  }
  return value;
}

export function parseContractAddress(value) {
  if (typeof value !== "string" || !isAddress(value)) {
    throw new Error("CONTRACT_ADDRESS must be a valid EVM address.");
  }
  return getAddress(value);
}

export function decodeAddressSlot(value) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(value)) {
    throw new Error("Storage slot value must be exactly 32 bytes of hex.");
  }

  const address = `0x${value.slice(-40)}`;
  if (/^0x0{40}$/i.test(address)) return null;
  return getAddress(address);
}

export function summarizeProxySlots(rawSlots) {
  const implementation = decodeAddressSlot(rawSlots.implementation);
  const admin = decodeAddressSlot(rawSlots.admin);
  const beacon = decodeAddressSlot(rawSlots.beacon);

  let proxyKind = "not-detected";
  if (implementation && beacon) proxyKind = "ambiguous";
  else if (implementation) proxyKind = "implementation";
  else if (beacon) proxyKind = "beacon";

  return {
    proxyKind,
    isProxy: proxyKind !== "not-detected" && proxyKind !== "ambiguous",
    implementation,
    admin,
    beacon,
  };
}
