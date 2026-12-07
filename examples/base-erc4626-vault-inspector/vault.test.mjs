import test from "node:test";
import assert from "node:assert/strict";
import { inspectVault } from "./vault.mjs";

const vault = "0x1111111111111111111111111111111111111111";
const asset = "0x2222222222222222222222222222222222222222";

function mockClient({ chainId = 8453, previewShares = 500000000000000000n } = {}) {
  const calls = [];
  return {
    calls,
    async getChainId() { return chainId; },
    async readContract(request) {
      calls.push(request);
      switch (request.functionName) {
        case "asset": return asset;
        case "decimals": return request.address === vault ? 18 : 6;
        case "totalAssets": return 1250000000n;
        case "totalSupply": return 1000000000000000000n;
        case "convertToAssets": return 1250000n;
        case "convertToShares": return 800000000000000000n;
        case "previewDeposit": return previewShares;
        default: throw new Error("unexpected contract call");
      }
    }
  };
}

test("reads vault accounting and conversion values on Base Mainnet", async () => {
  const client = mockClient();
  const result = await inspectVault(client, vault);
  assert.equal(result.network, "Base Mainnet");
  assert.equal(result.asset, asset);
  assert.equal(result.totalAssets, "1250");
  assert.equal(result.totalSupply, "1");
  assert.equal(result.assetsPerShare, "0.00000000000125");
  assert.equal(result.sharesPerAsset, "0.0000000000000008");
  assert.equal(client.calls.length, 6);
});

test("previews a deposit using the underlying asset decimals", async () => {
  const result = await inspectVault(mockClient(), vault, "mainnet", "25.5");
  assert.equal(result.depositPreview.assets, "25.5");
  assert.equal(result.depositPreview.estimatedShares, "0.5");
});

test("accepts Base Sepolia only when the RPC chain ID matches", async () => {
  const result = await inspectVault(mockClient({ chainId: 84532 }), vault, "sepolia");
  assert.equal(result.chainId, 84532);
});

test("rejects an RPC chain ID mismatch before making contract calls", async () => {
  const client = mockClient({ chainId: 1 });
  await assert.rejects(() => inspectVault(client, vault), /RPC chain ID mismatch/);
  assert.equal(client.calls.length, 0);
});

test("rejects malformed vault and asset addresses", async () => {
  await assert.rejects(() => inspectVault(mockClient(), "not-an-address"), /vaultAddress/);
  const client = {
    async getChainId() { return 8453; },
    async readContract({ functionName }) {
      if (functionName === "asset") return "bad-address";
      if (functionName === "decimals") return 18;
      return 0n;
    }
  };
  await assert.rejects(() => inspectVault(client, vault), /vault asset address/);
});

test("rejects unsupported networks and invalid deposit amounts", async () => {
  await assert.rejects(() => inspectVault(mockClient(), vault, "optimism"), /network must be/);
  await assert.rejects(() => inspectVault(mockClient(), vault, "mainnet", ""), /depositAmount/);
});
