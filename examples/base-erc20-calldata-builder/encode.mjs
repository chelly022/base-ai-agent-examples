import { encodeFunctionData, parseAbi, isAddress, getAddress } from "viem";

const abi = parseAbi([
  "function transfer(address to, uint256 amount)",
  "function approve(address spender, uint256 amount)",
  "function transferFrom(address from, address to, uint256 amount)"
]);

function address(value, label) {
  if (typeof value !== "string" || !isAddress(value, { strict: false })) {
    throw new Error(`${label} must be a valid 20-byte hexadecimal address`);
  }
  return getAddress(value);
}

function amount(value) {
  if (typeof value !== "string" && typeof value !== "bigint" && typeof value !== "number") {
    throw new Error("amount must be an integer string, bigint, or safe integer");
  }
  if (typeof value === "number" && !Number.isSafeInteger(value)) {
    throw new Error("numeric amount must be a safe integer; use a string for large values");
  }
  const text = String(value);
  if (!/^(0|[1-9][0-9]*)$/.test(text)) throw new Error("amount must be a non-negative integer in token base units");
  return BigInt(text);
}

/** Encode common ERC-20 calls locally; amount is always in smallest token units. */
export function encodeErc20Call(method, args) {
  if (!["transfer", "approve", "transferFrom"].includes(method)) {
    throw new Error("method must be transfer, approve, or transferFrom");
  }
  let values;
  if (method === "transfer") values = [address(args.to, "to"), amount(args.amount)];
  if (method === "approve") values = [address(args.spender, "spender"), amount(args.amount)];
  if (method === "transferFrom") values = [address(args.from, "from"), address(args.to, "to"), amount(args.amount)];
  return encodeFunctionData({ abi, functionName: method, args: values });
}
