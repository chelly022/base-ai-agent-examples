const NETWORKS = {
  mainnet: { chainId: 8453 },
  sepolia: { chainId: 84532 }
};

export async function inspectEndpoint(url, expectedChainId, fetchImpl = fetch, timeoutMs = 8000) {
  const started = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let requestId = 0;

  async function rpc(method, params = []) {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++requestId, method, params }),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (payload.error) throw new Error(payload.error.message || "RPC error");
    if (!("result" in payload)) throw new Error("Malformed JSON-RPC response");
    return payload.result;
  }

  try {
    const chainHex = await rpc("eth_chainId");
    const chainId = Number(BigInt(chainHex));
    if (chainId !== expectedChainId) {
      throw new Error(`Wrong chain ID: expected ${expectedChainId}, received ${chainId}`);
    }
    const block = await rpc("eth_getBlockByNumber", ["latest", false]);
    if (!block || !block.number || !block.hash) throw new Error("Latest block response is incomplete");
    return {
      url,
      ok: true,
      chainId,
      blockNumber: Number(BigInt(block.number)),
      blockHash: block.hash,
      latencyMs: Math.round(performance.now() - started),
      error: null
    };
  } catch (error) {
    return {
      url,
      ok: false,
      chainId: null,
      blockNumber: null,
      blockHash: null,
      latencyMs: Math.round(performance.now() - started),
      error: error.name === "AbortError" ? `Request timed out after ${timeoutMs} ms` : error.message
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function compareEndpoints(urls, network, fetchImpl = fetch, timeoutMs = 8000) {
  const config = NETWORKS[network];
  if (!config) throw new Error("Network must be mainnet or sepolia");
  const cleaned = urls.map(value => value.trim()).filter(Boolean);
  if (cleaned.length === 0) throw new Error("Provide at least one RPC URL");
  if (cleaned.some(value => !/^https:\/\//i.test(value))) {
    throw new Error("RPC endpoints must use HTTPS");
  }
  const results = await Promise.all(
    cleaned.map(url => inspectEndpoint(url, config.chainId, fetchImpl, timeoutMs))
  );
  const healthy = results.filter(result => result.ok);
  const sameHead = healthy.length > 1 &&
    healthy.every(result => result.blockNumber === healthy[0].blockNumber && result.blockHash === healthy[0].blockHash);
  return {
    network,
    expectedChainId: config.chainId,
    checkedAt: new Date().toISOString(),
    healthyCount: healthy.length,
    endpointCount: results.length,
    headAgreement: healthy.length < 2 ? "not enough healthy endpoints" : sameHead ? "all healthy endpoints agree" : "healthy endpoints report different latest blocks",
    endpoints: results
  };
}
