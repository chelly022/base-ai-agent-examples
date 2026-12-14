import {
  createPublicClient,
  http,
  parseAbi,
} from 'viem';
import { base, baseSepolia } from 'viem/chains';
import { readConfig, summarizeTransfers } from './transfer.mjs';

const transferAbi = parseAbi([
  'event Transfer(address indexed from, address indexed to, uint256 value)',
]);
const metadataAbi = parseAbi([
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
]);

export async function inspectTransfers(env = process.env) {
  const config = readConfig(env);
  const network = env.BASE_NETWORK === 'sepolia' ? baseSepolia : base;
  const rpcUrl = env.BASE_RPC_URL || (network.id === base.id
    ? 'https://mainnet.base.org'
    : 'https://sepolia.base.org');

  const client = createPublicClient({ chain: network, transport: http(rpcUrl) });
  const chainId = await client.getChainId();
  if (chainId !== network.id) {
    throw new Error(`Wrong network: received chain ID ${chainId}, expected ${network.id}`);
  }

  const [decimals, symbol, logs] = await Promise.all([
    client.readContract({ address: config.tokenAddress, abi: metadataAbi, functionName: 'decimals' }),
    client.readContract({ address: config.tokenAddress, abi: metadataAbi, functionName: 'symbol' }),
    client.getLogs({
      address: config.tokenAddress,
      event: transferAbi[0],
      fromBlock: config.fromBlock,
      toBlock: config.toBlock,
    }),
  ]);

  const summary = summarizeTransfers(logs, config.accountAddress, decimals);
  const result = {
    network: network.name,
    chainId,
    tokenAddress: config.tokenAddress,
    symbol,
    decimals,
    accountAddress: config.accountAddress,
    fromBlock: config.fromBlock.toString(),
    toBlock: config.toBlock.toString(),
    ...summary,
  };
  console.log(JSON.stringify(result, null, 2));
  return result;
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) {
  inspectTransfers().catch((error) => {
    console.error('Base ERC-20 transfer inspector failed:', error.message);
    process.exitCode = 1;
  });
}
