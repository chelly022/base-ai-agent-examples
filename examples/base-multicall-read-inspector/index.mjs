import { createPublicClient, http, parseAbi } from 'viem';
import { base, baseSepolia } from 'viem/chains';
import { formatBatchResults, parseBlockNumber, parseCallsJson, parseNetwork, stringifyResults } from './batch.mjs';

const networks = {
  base: { chain: base, rpcUrl: 'https://mainnet.base.org' },
  'base-sepolia': { chain: baseSepolia, rpcUrl: 'https://sepolia.base.org' },
};

export async function inspectBatch({ callsJson, networkName = 'base-sepolia', rpcUrl, blockNumber }) {
  const selectedNetwork = parseNetwork(networkName);
  const network = networks[selectedNetwork];
  const calls = parseCallsJson(callsJson);
  const atBlock = parseBlockNumber(blockNumber);
  const endpoint = rpcUrl ?? network.rpcUrl;
  if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) throw new Error('BASE_RPC_URL must use HTTPS');

  const client = createPublicClient({ chain: network.chain, transport: http(endpoint) });
  const chainId = await client.getChainId();
  if (chainId !== network.chain.id) throw new Error(`Wrong network: expected chain ID ${network.chain.id}, received ${chainId}`);

  const contracts = calls.map((call) => ({
    address: call.address,
    abi: parseAbi([call.function]),
    functionName: call.functionName,
    args: call.args,
  }));
  const rpcResults = await client.multicall({
    contracts,
    allowFailure: true,
    ...(atBlock === undefined ? {} : { blockNumber: atBlock }),
  });
  const results = formatBatchResults(rpcResults, calls);
  return {
    network: selectedNetwork,
    chainId,
    blockNumber: atBlock?.toString() ?? 'latest',
    callCount: calls.length,
    successCount: results.filter((item) => item.status === 'success').length,
    failureCount: results.filter((item) => item.status === 'failure').length,
    readOnly: true,
    results,
  };
}

async function main() {
  const result = await inspectBatch({
    callsJson: process.env.CALLS_JSON,
    networkName: process.env.BASE_NETWORK ?? 'base-sepolia',
    rpcUrl: process.env.BASE_RPC_URL,
    blockNumber: process.env.BLOCK_NUMBER,
  });
  console.log(stringifyResults(result));
}

main().catch((error) => {
  console.error('Base Multicall inspection failed:', error.shortMessage ?? error.message);
  process.exitCode = 1;
});
