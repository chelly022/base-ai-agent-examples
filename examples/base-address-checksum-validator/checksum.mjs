import { getAddress, isAddress } from "viem";

/** Validate an EVM address and return its EIP-55 checksum form. */
export function checksumAddress(input) {
  if (typeof input !== "string" || !isAddress(input, { strict: false })) {
    throw new Error("address must be a 20-byte hexadecimal EVM address with 0x prefix");
  }
  // viem validates mixed-case checksum inputs and normalizes all-lower/all-upper.
  return getAddress(input);
}

/** True when the supplied address is already in canonical EIP-55 checksum form. */
export function isChecksummedAddress(input) {
  try {
    return input === checksumAddress(input);
  } catch {
    return false;
  }
}
