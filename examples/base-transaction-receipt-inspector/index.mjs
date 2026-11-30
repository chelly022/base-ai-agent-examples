import { createPublicClient, formatEther, http } from "viem";
import { base, baseSepolia } from "viem/chains";
import {
  parseNetwork,
  parseTransactionHash,
  summarizeReceipt,
} from "./parse.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

async function main() {
  const networkName = parseNetwork(process.env.BASE_NETWORK);
  const transactionHash = parseTransactionHash(process.env.TX_HASH);
  const network = networks[networkName];
  const rpcUrl = process.env.BASE_RPC_URL ?? network.rpcUrl;

  if (!rpcUrl.startsWith("https://")) {
    throw new Error("BASE_RPC_URL must use HTTPS.");
  }

  const client = createPublicClient({
    chain: network.chain,
    transport: http(rpcUrl),
  });

  const actualChainId = await client.getChainId();
  if (actualChainId !== network.chain.id) {
    throw new Error(
      `Wrong network: expected chain ID ${network.chain.id}, received ${actualChainId}.`,
    );
  }

  const [receipt, latestBlockNumber] = await Promise.all([
    client.getTransactionReceipt({ hash: transactionHash }),
    client.getBlockNumber(),
  ]);

  const summary = summarizeReceipt(receipt, latestBlockNumber);

  console.log(JSON.stringify({
    ...summary,
    network: networkName,
    chainId: actualChainId,
    executionFeeETH: formatEther(BigInt(summary.executionFeeWei)),
    feeNote: "Execution fee only; this calculation excludes Base L1 data fees.",
    readOnly: true,
  }, null, 2));
}

main().catch((error) => {
  console.error(
    "Base transaction receipt inspection failed:",
    error.shortMessage ?? error.message,
  );
  process.exitCode = 1;
});
