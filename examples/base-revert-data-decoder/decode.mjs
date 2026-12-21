import { decodeErrorResult } from "viem";

export function decodeRevertData(data, abi = []) {
  if (typeof data !== "string" || !/^0x[0-9a-fA-F]+$/.test(data) || data.length < 10) {
    throw new TypeError("Revert data must be hex with at least a 4-byte selector");
  }
  const normalized = data.toLowerCase();
  if (normalized.startsWith("0x08c379a0")) {
    try {
      const decoded = decodeErrorResult({ abi: [{ type: "error", name: "Error", inputs: [{ name: "message", type: "string" }] }], data });
      return { name: "Error", signature: "Error(string)", args: decoded.args, kind: "standard" };
    } catch { return { name: "Error(string)", signature: "0x08c379a0", args: null, kind: "malformed" }; }
  }
  if (normalized.startsWith("0x4e487b71")) {
    try {
      const decoded = decodeErrorResult({ abi: [{ type: "error", name: "Panic", inputs: [{ name: "code", type: "uint256" }] }], data });
      return { name: "Panic", signature: "Panic(uint256)", args: decoded.args, kind: "standard" };
    } catch { return { name: "Panic(uint256)", signature: "0x4e487b71", args: null, kind: "malformed" }; }
  }
  if (abi.length) {
    try {
      const decoded = decodeErrorResult({ abi, data });
      return { name: decoded.errorName, signature: decoded.signature, args: decoded.args, kind: "custom" };
    } catch {}
  }
  return { name: "Unknown revert", signature: normalized.slice(0, 10), args: null, kind: "unknown", raw: data };
}
