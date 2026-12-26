import { isAddress, parseAbi, encodeFunctionData } from "viem";

const abi = parseAbi([
  "function transfer(address to, uint256 value)",
  "function approve(address spender, uint256 value)",
]);

function amount(value, label) {
  if (!(typeof value === "string" || typeof value === "bigint" || typeof value === "number")) {
    throw new TypeError(label + " must be an integer string, bigint, or safe integer");
  }
  if (typeof value === "number" && !Number.isSafeInteger(value)) {
    throw new TypeError(label + " numeric value must be safe; use a string for large amounts");
  }
  const s = String(value);
  if (!/^(0|[1-9][0-9]*)$/.test(s)) throw new TypeError(label + " must be a non-negative integer");
  return BigInt(s);
}

export function planBatch(input) {
  if (!input || typeof input !== "object" || !Array.isArray(input.calls)) {
    throw new TypeError("Input must contain a calls array");
  }
  if (!isAddress(input.tokenAddress)) throw new TypeError("tokenAddress must be a valid EVM address");
  if (input.calls.length < 1 || input.calls.length > 100) {
    throw new RangeError("calls must contain between 1 and 100 entries");
  }
  const calls = input.calls.map((call, index) => {
    if (!call || typeof call !== "object") throw new TypeError("Call " + index + " must be an object");
    let functionName, args, label;
    if (call.method === "transfer") {
      if (!isAddress(call.to)) throw new TypeError("Call " + index + " recipient must be a valid address");
      functionName = "transfer"; args = [call.to, amount(call.amount, "Call " + index + " amount")]; label = "ERC-20 transfer";
    } else if (call.method === "approve") {
      if (!isAddress(call.spender)) throw new TypeError("Call " + index + " spender must be a valid address");
      functionName = "approve"; args = [call.spender, amount(call.amount, "Call " + index + " amount")]; label = "ERC-20 approve";
    } else {
      throw new RangeError("Call " + index + " method must be transfer or approve");
    }
    return {
      index,
      label,
      target: input.tokenAddress,
      functionName,
      args: args.map(v => typeof v === "bigint" ? v.toString() : v),
      calldata: encodeFunctionData({ abi, functionName, args }),
    };
  });
  return {
    chainId: input.chainId ?? 8453,
    tokenAddress: input.tokenAddress,
    count: calls.length,
    calls,
    note: "Prepared individual call payloads only. This tool does not bundle, sign, simulate, or submit transactions. Confirm token identity, recipients, spender, and amounts.",
  };
}
