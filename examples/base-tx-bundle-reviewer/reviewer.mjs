const HEX = /^0x[0-9a-fA-F]*$/;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;

function quantity(value, label) {
  if (typeof value !== "string" || !/^0x[0-9a-fA-F]+$/.test(value)) throw new Error(`${label} must be a hex quantity`);
  return BigInt(value);
}

export function validateTransaction(tx, index = 0) {
  const errors = [];
  if (!tx || typeof tx !== "object" || Array.isArray(tx)) return { index, valid: false, errors: ["transaction must be an object"] };
  if (tx.to !== undefined && tx.to !== null && !ADDRESS.test(tx.to)) errors.push("to must be a 20-byte hex address or null for contract creation");
  if (tx.data !== undefined && !HEX.test(tx.data)) errors.push("data must be hex bytes");
  if (tx.input !== undefined && !HEX.test(tx.input)) errors.push("input must be hex bytes");
  if (tx.data !== undefined && tx.input !== undefined && tx.data.toLowerCase() !== tx.input.toLowerCase()) errors.push("data and input fields disagree");
  for (const field of ["value", "gas", "gasLimit", "nonce", "chainId", "maxFeePerGas", "maxPriorityFeePerGas", "gasPrice", "type"]) {
    if (tx[field] !== undefined) {
      try { quantity(tx[field], field); } catch (e) { errors.push(e.message); }
    }
  }
  if (tx.maxFeePerGas !== undefined && tx.maxPriorityFeePerGas !== undefined) {
    try {
      if (quantity(tx.maxPriorityFeePerGas, "maxPriorityFeePerGas") > quantity(tx.maxFeePerGas, "maxFeePerGas")) {
        errors.push("maxPriorityFeePerGas exceeds maxFeePerGas");
      }
    } catch {}
  }
  return { index, valid: errors.length === 0, errors };
}

export function reviewBundle(bundle, expectedChainId = 8453) {
  if (!Array.isArray(bundle) || bundle.length === 0) throw new Error("bundle must be a non-empty array of transaction objects");
  if (!Number.isSafeInteger(expectedChainId) || expectedChainId <= 0) throw new Error("expectedChainId must be a positive safe integer");
  const reviews = bundle.map((tx, index) => validateTransaction(tx, index));
  const chainIds = bundle.filter(tx => tx && tx.chainId !== undefined).map(tx => {
    try { return Number(quantity(tx.chainId, "chainId")); } catch { return null; }
  });
  const chainMismatch = chainIds.some(id => id !== expectedChainId);
  const totalValueWei = bundle.reduce((sum, tx, i) => {
    if (reviews[i].valid && tx.value !== undefined) return sum + quantity(tx.value, "value");
    return sum;
  }, 0n);
  return {
    expectedChainId,
    transactionCount: bundle.length,
    validCount: reviews.filter(x => x.valid).length,
    invalidCount: reviews.filter(x => !x.valid).length,
    chainMismatch,
    totalValueWei: totalValueWei.toString(),
    reviews,
    warnings: [
      ...(chainMismatch ? ["One or more transaction chain IDs do not match the selected network."] : []),
      ...(!chainIds.length ? ["No chainId field was supplied; network binding cannot be confirmed."] : []),
      "Review destination, calldata, value, and contract behavior before signing. Structural validation does not establish transaction safety."
    ]
  };
}
