import { decodeFunctionData, isAddress, isHex } from "viem";

const erc20Abi = [
  { type: "function", name: "transfer", stateMutability: "nonpayable", inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "approve", stateMutability: "nonpayable", inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] },
  { type: "function", name: "transferFrom", stateMutability: "nonpayable", inputs: [{ name: "from", type: "address" }, { name: "to", type: "address" }, { name: "amount", type: "uint256" }], outputs: [{ type: "bool" }] }
];

function serialize(value) {
  if (typeof value === "bigint") return value.toString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, serialize(item)]));
  return value;
}

/**
 * Inspect transaction fields locally. This function never contacts an RPC
 * endpoint and never signs or broadcasts a transaction.
 */
export function inspectTransaction({ to, data, value = 0n }) {
  if (to !== null && to !== undefined && !isAddress(to)) {
    throw new TypeError("to must be a valid EVM address or null");
  }
  if (typeof data !== "string" || !isHex(data)) {
    throw new TypeError("data must be a valid 0x-prefixed hex string");
  }

  let nativeValue;
  try {
    nativeValue = BigInt(value);
  } catch {
    throw new TypeError("value must be an integer amount in wei");
  }
  if (nativeValue < 0n) throw new RangeError("value cannot be negative");

  if (data === "0x") {
    return {
      kind: to ? "native-transfer-or-empty-call" : "contract-creation",
      to: to ?? null,
      valueWei: nativeValue.toString(),
      note: "Empty calldata does not prove that a native transfer occurred; inspect the transaction receipt and destination."
    };
  }

  try {
    const decoded = decodeFunctionData({ abi: erc20Abi, data });
    return {
      kind: "erc20-call",
      functionName: decoded.functionName,
      args: serialize(decoded.args),
      to: to ?? null,
      valueWei: nativeValue.toString(),
      warning: "Selector decoding is not proof that the destination is an ERC-20 contract. Verify the contract address and ABI before trusting this interpretation."
    };
  } catch {
    return {
      kind: "unknown-calldata",
      to: to ?? null,
      valueWei: nativeValue.toString(),
      selector: data.length >= 10 ? data.slice(0, 10) : data,
      note: "The calldata does not match the supported ERC-20 functions. No assumptions were made about its behavior."
    };
  }
}
