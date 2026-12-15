import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBatchResults, parseBlockNumber, parseCallsJson, parseNetwork, stringifyResults, validateCalls } from './batch.mjs';

const token = '0x1111111111111111111111111111111111111111';
const wallet = '0x2222222222222222222222222222222222222222';

test('accepts Base Mainnet and Base Sepolia only', () => {
  assert.equal(parseNetwork('base'), 'base');
  assert.equal(parseNetwork('base-sepolia'), 'base-sepolia');
  assert.throws(() => parseNetwork('ethereum'), /BASE_NETWORK/);
});

test('parses read calls and extracts function names', () => {
  const calls = parseCallsJson(JSON.stringify([
    { address: token, function: 'function symbol() view returns (string)' },
    { address: token, function: 'function balanceOf(address) view returns (uint256)', args: [wallet] },
  ]));
  assert.equal(calls.length, 2);
  assert.equal(calls[0].functionName, 'symbol');
  assert.deepEqual(calls[1].args, [wallet]);
});

test('rejects malformed JSON, empty batches, and more than 100 calls', () => {
  assert.throws(() => parseCallsJson('{bad'), /valid JSON/);
  assert.throws(() => validateCalls([]), /At least one/);
  assert.throws(() => validateCalls(Array.from({ length: 101 }, () => ({ address: token, function: 'function totalSupply() view returns (uint256)' }))), /at most 100/);
});

test('rejects invalid addresses, signatures, and argument shapes', () => {
  assert.throws(() => validateCalls([{ address: 'bad', function: 'function name() view returns (string)' }]), /address/);
  assert.throws(() => validateCalls([{ address: token, function: 'not a function' }]), /function signature/);
  assert.throws(() => validateCalls([{ address: token, function: 'function balanceOf(address) view returns (uint256)', args: 'bad' }]), /args must be an array/);
});

test('parses optional block numbers without losing integer precision', () => {
  assert.equal(parseBlockNumber(undefined), undefined);
  assert.equal(parseBlockNumber('123'), 123n);
  assert.equal(parseBlockNumber('9007199254740993'), 9007199254740993n);
  assert.throws(() => parseBlockNumber('-1'), /non-negative/);
  assert.throws(() => parseBlockNumber('1.5'), /non-negative/);
});

test('preserves successful and failed individual calls', () => {
  const calls = [{ address: token, functionName: 'totalSupply' }, { address: token, functionName: 'symbol' }];
  const formatted = formatBatchResults([
    { status: 'success', result: 123n },
    { status: 'failure', error: { shortMessage: 'Reverted' } },
  ], calls);
  assert.equal(formatted[0].result, 123n);
  assert.equal(formatted[1].status, 'failure');
  assert.equal(formatted[1].error, 'Reverted');
  assert.match(stringifyResults(formatted), /"result": "123"/);
});

test('rejects mismatched RPC result counts', () => {
  assert.throws(() => formatBatchResults([], [{ address: token }]), /count does not match/);
});
