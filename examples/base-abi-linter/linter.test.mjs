import test from "node:test";
import assert from "node:assert/strict";
import { lintAbi } from "./linter.mjs";

test("accepts basic view and transfer ABI entries", () => {
  const r = lintAbi([
    { type:"function", name:"balanceOf", stateMutability:"view", inputs:[{type:"address"}], outputs:[{type:"uint256"}] },
    { type:"function", name:"transfer", stateMutability:"nonpayable", inputs:[{type:"address"},{type:"uint256"}], outputs:[{type:"bool"}] },
    { type:"event", name:"Transfer", inputs:[{type:"address",indexed:true},{type:"address",indexed:true},{type:"uint256"}] }
  ]);
  assert.equal(r.issues.length, 0);
  assert.deepEqual(r.summary, {entries:3,functions:2,events:1,errors:0});
});

test("reports missing mutability, malformed tuple and duplicate signature", () => {
  const r = lintAbi([
    { type:"function", name:"f", inputs:[{type:"tuple"}] },
    { type:"function", name:"f", stateMutability:"view", inputs:[], outputs:[] }
  ]);
  assert.ok(r.issues.some(x => x.includes("stateMutability")));
  assert.ok(r.issues.some(x => x.includes("tuple type requires components")));
  assert.ok(r.issues.some(x => x.includes("duplicate function signature")));
});

test("warns about payable functions and overloaded names", () => {
  const r = lintAbi([
    {type:"function",name:"send",stateMutability:"payable",inputs:[],outputs:[]},
    {type:"function",name:"send",stateMutability:"view",inputs:[{type:"address"}],outputs:[]}
  ]);
  assert.ok(r.warnings.some(x => x.includes("payable")));
  assert.ok(r.warnings.some(x => x.includes("overloaded")));
});

test("rejects non-array ABI", () => {
  assert.equal(lintAbi({}).issues[0], "ABI must be a JSON array.");
});
