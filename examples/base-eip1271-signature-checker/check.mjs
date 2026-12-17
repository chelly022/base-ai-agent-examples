import { isHex, size } from "viem";

export const EIP1271_MAGIC_VALUE = "0x1626ba7e";
export const EIP1271_INVALID_VALUE = "0xffffffff";

const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const DIGEST_PATTERN = /^0x[0-9a-fA-F]{64}$/;

export function validateSignatureCheckInput({ wallet, digest, signature }) {
  if (typeof wallet !== "string" || !ADDRESS_PATTERN.test(wallet)) {
    throw new Error("wallet must be a 20-byte hex contract address");
  }
  if (typeof digest !== "string" || !DIGEST_PATTERN.test(digest)) {
    throw new Error("digest must be a 32-byte hex value");
  }
  if (typeof signature !== "string" || !isHex(signature) || size(signature) === 0) {
    throw new Error("signature must be non-empty 0x-prefixed hex bytes");
  }
  return { wallet, digest, signature };
}

/**
 * Interpret the bytes4 response returned by an EIP-1271 wallet.
 * This only classifies the on-chain response; it does not prove a signature
 * is safe to use in another context or that the wallet's policy is trusted.
 */
export function interpretEip1271Result(result) {
  if (typeof result !== "string" || !/^0x[0-9a-fA-F]{8}$/.test(result)) {
    return { valid: false, status: "malformed-response", result };
  }
  const normalized = result.toLowerCase();
  if (normalized === EIP1271_MAGIC_VALUE) {
    return { valid: true, status: "valid", result: normalized };
  }
  if (normalized === EIP1271_INVALID_VALUE) {
    return { valid: false, status: "invalid", result: normalized };
  }
  return { valid: false, status: "unexpected-magic-value", result: normalized };
}
