import test from 'node:test';
import assert from 'node:assert/strict';
import { readConfig, summarizeTransfers, validateBlockRange } from './transfer.mjs';

const wallet = '0x1111111111111111111111111111111111111111';
const other = '0x2222222222222222222222222222222222222222';

test('validates an inclusive block range and returns bigint bounds', () => {
  assert.deepEqual(validateBlockRange(10, 20), {
    fromBlock: 10n,
    toBlock: 20n,
  });
});

test('rejects reversed, unsafe, and oversized block ranges', () => {
  assert.throws(() => validateBlockRange(20, 10), /greater than or equal/);
  assert.throws(() => validateBlockRange(-1, 10), /non-negative/);
  assert.throws(() => validateBlockRange(1, Number.MAX_SAFE_INTEGER + 1), /safe integer/);
  assert.throws(() => validateBlockRange(0, 50_001), /cannot exceed/);
});

test('requires valid token and account addresses', () => {
  assert.throws(() => readConfig({
    TOKEN_ADDRESS: 'bad',
    ACCOUNT_ADDRESS: wallet,
    FROM_BLOCK: '1',
    TO_BLOCK: '2',
  }), /TOKEN_ADDRESS/);
  assert.throws(() => readConfig({
    TOKEN_ADDRESS: other,
    ACCOUNT_ADDRESS: 'bad',
    FROM_BLOCK: '1',
    TO_BLOCK: '2',
  }), /ACCOUNT_ADDRESS/);
});

test('summarizes incoming, outgoing, and self transfers without floating point', () => {
  const logs = [
    { blockNumber: 12n, logIndex: 1, transactionHash: '0xabc', args: { from: other, to: wallet, value: 1_250_000n } },
    { blockNumber: 13n, logIndex: 0, transactionHash: '0xdef', args: { from: wallet, to: other, value: 250_000n } },
    { blockNumber: 14n, logIndex: 0, transactionHash: '0x123', args: { from: wallet, to: wallet, value: 500_000n } },
    { blockNumber: 15n, logIndex: 0, transactionHash: '0x456', args: { from: other, to: other, value: 99n } },
  ];

  const result = summarizeTransfers(logs, wallet, 6);
  assert.equal(result.transferCount, 3);
  assert.equal(result.incomingRaw, '1250000');
  assert.equal(result.outgoingRaw, '250000');
  assert.equal(result.netRaw, '1000000');
  assert.equal(result.incoming, '1.25');
  assert.equal(result.outgoing, '0.25');
  assert.equal(result.net, '1');
  assert.equal(result.selfTransferCount, 1);
  assert.deepEqual(result.transfers.map((item) => item.direction), ['in', 'out', 'self']);
});

test('rejects malformed log values and invalid decimals', () => {
  assert.throws(() => summarizeTransfers([], wallet, -1), /decimals/);
  assert.throws(() => summarizeTransfers([
    { args: { from: other, to: wallet, value: '100' } },
  ], wallet, 18), /non-negative bigint/);
});
