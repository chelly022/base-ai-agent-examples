import test from "node:test";
import assert from "node:assert/strict";
import { inspectEndpoint, compareEndpoints } from "./comparator.mjs";

function fakeFetch(responses) {
  return async (_url, options) => {
    const body = JSON.parse(options.body);
    const result = responses[body.method];
    return { ok: true, status: 200, json: async () => ({ jsonrpc: "2.0", id: body.id, result }) };
  };
}

test("accepts a Base Mainnet endpoint and reports latest block details", async () => {
  const fetcher = fakeFetch({
    eth_chainId: "0x2105",
    eth_getBlockByNumber: { number: "0x10", hash: "0xabc" }
  });
  const result = await inspectEndpoint("https://rpc.test", 8453, fetcher);
  assert.equal(result.ok, true);
  assert.equal(result.chainId, 8453);
  assert.equal(result.blockNumber, 16);
  assert.equal(result.blockHash, "0xabc");
});

test("rejects an endpoint on the wrong chain", async () => {
  const result = await inspectEndpoint("https://rpc.test", 8453, fakeFetch({ eth_chainId: "0x1" }));
  assert.equal(result.ok, false);
  assert.match(result.error, /Wrong chain ID/);
});

test("reports agreement when two endpoints return the same head", async () => {
  const fetcher = fakeFetch({
    eth_chainId: "0x2105",
    eth_getBlockByNumber: { number: "0x20", hash: "0xhead" }
  });
  const result = await compareEndpoints(["https://a.test", "https://b.test"], "mainnet", fetcher);
  assert.equal(result.healthyCount, 2);
  assert.equal(result.headAgreement, "all healthy endpoints agree");
});

test("rejects non-HTTPS endpoint URLs", async () => {
  await assert.rejects(() => compareEndpoints(["http://unsafe.test"], "mainnet"), /HTTPS/);
});

test("rejects unknown network names", async () => {
  await assert.rejects(() => compareEndpoints(["https://rpc.test"], "unknown"), /mainnet or sepolia/);
});

test("marks malformed latest block responses unhealthy", async () => {
  const result = await inspectEndpoint("https://rpc.test", 8453, fakeFetch({
    eth_chainId: "0x2105",
    eth_getBlockByNumber: null
  }));
  assert.equal(result.ok, false);
  assert.match(result.error, /incomplete/);
});
