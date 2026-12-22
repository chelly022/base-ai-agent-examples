import test from "node:test";
import assert from "node:assert/strict";
import { analyzeFeeHistory } from "./analyze.mjs";

const sample = {
  oldestBlock: "0x64",
  baseFeePerGas: ["0x64", "0x96", "0xc8"],
  gasUsedRatio: [0.5, 0.75],
  reward: [["0x2", "0x4", "0x6"], ["0x4", "0x6", "0x8"]]
};
test("summarizes block count, fees, utilization, rewards and next fee", () => {
  const out = analyzeFeeHistory(sample);
  assert.equal(out.blockCount, 2);
  assert.equal(out.oldestBlock, "100");
  assert.equal(out.averageBaseFeeWei, "125");
  assert.equal(out.lowestBaseFeeWei, "100");
  assert.equal(out.highestBaseFeeWei, "150");
  assert.equal(out.averageGasUtilizationPercent, 62.5);
  assert.equal(out.averagePriorityFeeWei, "5");
  assert.equal(out.baseFeeNextBlockWei, "200");
});
test("supports missing reward data", () => {
  assert.equal(analyzeFeeHistory({ ...sample, reward: undefined }).averagePriorityFeeWei, null);
});
test("rejects inconsistent array lengths", () => {
  assert.throws(() => analyzeFeeHistory({ ...sample, baseFeePerGas: ["0x1"] }), RangeError);
});
test("rejects invalid utilization", () => {
  assert.throws(() => analyzeFeeHistory({ ...sample, gasUsedRatio: [1.2, 0.4] }), TypeError);
});
test("rejects malformed RPC result", () => {
  assert.throws(() => analyzeFeeHistory(null), TypeError);
});
