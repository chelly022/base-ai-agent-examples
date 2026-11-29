export function parseTokenId(value) {
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value)) {
    throw new Error("TOKEN_ID must be a non-negative integer in decimal notation.");
  }

  return BigInt(value);
}

export function parseNetwork(value = "base-sepolia") {
  if (value !== "base" && value !== "base-sepolia") {
    throw new Error('BASE_NETWORK must be "base" or "base-sepolia".');
  }

  return value;
}
