import test from "node:test";
import assert from "node:assert/strict";
import { calculateGasCost } from "./gas.mjs";

test("calculates the estimated fee and a 20% gas buffer", () => {
  assert.deepEqual(calculateGasCost(21_000n, 1_000_000_000n), {
    estimatedCostWei: 21_000_000_000_000n,
    bufferedCostWei: 25_200_000_000_000n,
    bufferedGas: 25_200n,
  });
});

test("rounds buffered gas up to the next whole unit", () => {
  assert.equal(calculateGasCost(1n, 1n, 1).bufferedGas, 2n);
});

test("rejects invalid gas, gas price, and buffer values", () => {
  assert.throws(() => calculateGasCost(0n, 1n), /gas must be a positive bigint/);
  assert.throws(() => calculateGasCost(1n, -1n), /gasPrice must be a non-negative bigint/);
  assert.throws(() => calculateGasCost(1n, 1n, 101), /bufferPercent/);
});
