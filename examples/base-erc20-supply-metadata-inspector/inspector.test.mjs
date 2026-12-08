import test from "node:test";
import assert from "node:assert/strict";
import { inspectToken } from "./inspector.mjs";

const address = "0x0000000000000000000000000000000000000001";

function mockClient({ chainId = 84532, values = {} } = {}) {
  const calls = [];
  const defaults = {
    name: "Example USD",
    symbol: "eUSD",
    decimals: 6,
    totalSupply: 1234567890123n,
  };
  return {
    calls,
    async getChainId() { return chainId; },
    async readContract(args) {
      calls.push(args.functionName);
      return values[args.functionName] ?? defaults[args.functionName];
    },
  };
}

test("reads ERC-20 metadata and formats total supply", async () => {
  const client = mockClient();
  const result = await inspectToken({
    client, address, expectedChainId: 84532, network: "base-sepolia",
  });

  assert.deepEqual(client.calls.sort(), ["decimals", "name", "symbol", "totalSupply"]);
  assert.equal(result.name, "Example USD");
  assert.equal(result.symbol, "eUSD");
  assert.equal(result.decimals, 6);
  assert.equal(result.totalSupplyRaw, "1234567890123");
  assert.equal(result.totalSupplyFormatted, "1234567.890123");
  assert.equal(result.chainId, 84532);
  assert.equal(result.readOnly, true);
});

test("rejects an invalid token address", async () => {
  const client = mockClient();
  await assert.rejects(
    inspectToken({ client, address: "not-an-address", expectedChainId: 84532, network: "base-sepolia" }),
    /valid EVM address/,
  );
  assert.equal(client.calls.length, 0);
});

test("rejects an unexpected chain ID before reading the token", async () => {
  const client = mockClient({ chainId: 1 });
  await assert.rejects(
    inspectToken({ client, address, expectedChainId: 84532, network: "base-sepolia" }),
    /Wrong network: expected chain ID 84532, received 1/,
  );
  assert.equal(client.calls.length, 0);
});

test("rejects invalid decimals returned by a contract", async () => {
  const client = mockClient({ values: { decimals: 300 } });
  await assert.rejects(
    inspectToken({ client, address, expectedChainId: 84532, network: "base-sepolia" }),
    /invalid decimals/,
  );
});

test("rejects a non-bigint total supply", async () => {
  const client = mockClient({ values: { totalSupply: "1000" } });
  await assert.rejects(
    inspectToken({ client, address, expectedChainId: 84532, network: "base-sepolia" }),
    /invalid totalSupply/,
  );
});
