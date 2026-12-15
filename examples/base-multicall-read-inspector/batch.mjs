import { isAddress } from 'viem';

const FUNCTION_NAME = /^(?:function\s+)?([A-Za-z_$][\w$]*)\s*\(/;

export function parseNetwork(value = 'base-sepolia') {
  if (value !== 'base' && value !== 'base-sepolia') throw new Error('BASE_NETWORK must be "base" or "base-sepolia"');
  return value;
}

export function parseCallsJson(value) {
  if (typeof value !== 'string' || value.length === 0) throw new Error('CALLS_JSON must contain a JSON array of read calls');
  let calls;
  try { calls = JSON.parse(value); } catch { throw new Error('CALLS_JSON must be valid JSON'); }
  return validateCalls(calls);
}

export function validateCalls(calls) {
  if (!Array.isArray(calls) || calls.length === 0) throw new Error('At least one read call is required');
  if (calls.length > 100) throw new Error('A batch may contain at most 100 calls');
  return calls.map((call, index) => {
    if (!call || typeof call !== 'object' || Array.isArray(call)) throw new Error(\`Call \${index + 1} must be an object\`);
    if (typeof call.address !== 'string' || !isAddress(call.address)) throw new Error(\`Call \${index + 1} has an invalid contract address\`);
    if (typeof call.function !== 'string' || !FUNCTION_NAME.test(call.function.trim())) throw new Error(\`Call \${index + 1} must include a function signature\`);
    if (call.args !== undefined && !Array.isArray(call.args)) throw new Error(\`Call \${index + 1} args must be an array\`);
    return { address: call.address, function: call.function.trim(), functionName: call.function.trim().match(FUNCTION_NAME)[1], args: call.args ?? [] };
  });
}

export function parseBlockNumber(value) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new Error('BLOCK_NUMBER must be a non-negative decimal integer');
  return BigInt(value);
}

export function formatBatchResults(results, calls) {
  if (!Array.isArray(results) || results.length !== calls.length) throw new Error('RPC result count does not match the requested call count');
  return results.map((item, index) => {
    const call = calls[index];
    if (item.status === 'success') return { index, address: call.address, function: call.functionName, status: 'success', result: item.result };
    return { index, address: call.address, function: call.functionName, status: 'failure', error: item.error?.shortMessage ?? item.error?.message ?? 'Call failed' };
  });
}

export function stringifyResults(value) {
  return JSON.stringify(value, (_, item) => typeof item === 'bigint' ? item.toString() : item, 2);
}
