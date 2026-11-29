import { keccak256 } from "viem";

export function inspectRuntimeCode(code, expectedHash) {
  if (typeof expectedHash !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(expectedHash)) {
    throw new TypeError("expectedHash must be a 32-byte 0x-prefixed hex hash");
  }
  if (code === undefined || code === null || code === "0x") {
    return { deployed: false, matches: false, actualHash: null };
  }
  if (typeof code !== "string" || !/^0x(?:[0-9a-fA-F]{2})+$/.test(code)) {
    throw new TypeError("code must be non-empty, even-length 0x-prefixed hex");
  }

  const actualHash = keccak256(code);
  return {
    deployed: true,
    matches: actualHash.toLowerCase() === expectedHash.toLowerCase(),
    actualHash,
  };
}
