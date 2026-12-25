import { hashTypedData, isAddress } from "viem";

const PERMIT_TYPES = {
  Permit: [
    { name: "owner", type: "address" },
    { name: "spender", type: "address" },
    { name: "value", type: "uint256" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ],
};

function uint(value, label) {
  if (!(typeof value === "string" || typeof value === "bigint" || typeof value === "number")) {
    throw new TypeError(label + " must be an integer string, bigint, or safe integer");
  }
  if (typeof value === "number" && !Number.isSafeInteger(value)) {
    throw new TypeError(label + " number must be a safe integer; use a string for large values");
  }
  const text = String(value);
  if (!/^(0|[1-9][0-9]*)$/.test(text)) throw new TypeError(label + " must be a non-negative integer");
  return BigInt(text);
}

export function buildPermitTypedData(input) {
  if (!input || typeof input !== "object") throw new TypeError("Input must be an object");
  const { tokenName, tokenAddress, owner, spender, value, nonce, deadline, chainId = 8453 } = input;
  if (typeof tokenName !== "string" || !tokenName.trim()) throw new TypeError("tokenName is required");
  for (const [label, address] of [["tokenAddress", tokenAddress], ["owner", owner], ["spender", spender]]) {
    if (!isAddress(address)) throw new TypeError(label + " must be a valid EVM address");
  }
  const id = uint(chainId, "chainId");
  if (id !== 8453n && id !== 84532n) throw new RangeError("chainId must be Base Mainnet (8453) or Base Sepolia (84532)");
  const domain = { name: tokenName, version: "1", chainId: id, verifyingContract: tokenAddress };
  const message = { owner, spender, value: uint(value, "value"), nonce: uint(nonce, "nonce"), deadline: uint(deadline, "deadline") };
  const digest = hashTypedData({ domain, types: PERMIT_TYPES, primaryType: "Permit", message });
  return {
    domain,
    types: PERMIT_TYPES,
    primaryType: "Permit",
    message,
    digest,
    note: "Digest only: no wallet signature is created and no transaction is sent. Confirm the token implements EIP-2612 and its domain matches before signing.",
  };
}
