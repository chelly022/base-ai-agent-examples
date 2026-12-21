import test from "node:test";
import assert from "node:assert/strict";
import { decodeRevertData } from "./decode.mjs";

test("recognizes standard Error(string)", () => {
  const data = "0x08c379a0" + "0".repeat(63) + "20" + "0".repeat(63) + "04" + Buffer.from("oops").toString("hex").padEnd(64, "0");
  assert.equal(decodeRevertData(data).name, "Error");
  assert.deepEqual(decodeRevertData(data).args, ["oops"]);
});
test("recognizes Panic(uint256)", () => {
  assert.equal(decodeRevertData("0x4e487b71" + "0".repeat(63) + "11").name, "Panic");
});
test("returns unknown selector and raw bytes", () => {
  const out = decodeRevertData("0xdeadbeef" + "00".repeat(32));
  assert.equal(out.kind, "unknown");
  assert.equal(out.signature, "0xdeadbeef");
});
test("decodes a custom error from ABI", () => {
  const abi = [{ type: "error", name: "Unauthorized", inputs: [{ name: "account", type: "address" }] }];
  const out = decodeRevertData("0x8e4a23d6" + "0".repeat(24) + "1234567890123456789012345678901234567890", abi);
  assert.equal(out.kind, "custom");
  assert.equal(out.name, "Unauthorized");
});
test("rejects malformed hex", () => {
  assert.throws(() => decodeRevertData("not hex"), TypeError);
});
