import test from "node:test";
import assert from "node:assert/strict";
import { encodeAbiParameters, encodeEventTopics, parseAbi } from "viem";
import { decodeLog, stringifyDecodedEvent } from "./decode.mjs";

const abi = parseAbi([
  "event Transfer(address indexed from, address indexed to, uint256 value)"
]);
const from = "0x0000000000000000000000000000000000000001";
const to = "0x0000000000000000000000000000000000000002";
const topics = encodeEventTopics({
  abi,
  eventName: "Transfer",
  args: { from, to }
});
const data = encodeAbiParameters(
  [{ type: "uint256" }],
  [12345678901234567890n]
);

test("decodes an ERC-20 Transfer log and preserves large integers", () => {
  const decoded = decodeLog({ abi, log: { topics, data } });
  assert.equal(decoded.eventName, "Transfer");
  assert.equal(decoded.args.from.toLowerCase(), from);
  assert.equal(decoded.args.to.toLowerCase(), to);
  assert.equal(decoded.args.value, 12345678901234567890n);
  const output = JSON.parse(stringifyDecodedEvent(decoded));
  assert.equal(output.args.value, "12345678901234567890");
});

test("rejects an empty ABI", () => {
  assert.throws(() => decodeLog({ abi: [], log: { topics, data } }), /ABI/);
});

test("rejects malformed log data", () => {
  assert.throws(() => decodeLog({ abi, log: { topics, data: "0x123" } }), /Log data/);
});

test("rejects malformed topics", () => {
  assert.throws(() => decodeLog({ abi, log: { topics: ["0x1234"], data } }), /Log topics/);
});

test("rejects logs that do not match the supplied event ABI", () => {
  assert.throws(() => decodeLog({ abi, log: { topics: [], data: "0x" } }));
});
