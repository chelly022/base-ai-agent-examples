import { createPublicClient, formatEther, http, keccak256 } from "viem";
import { base, baseSepolia } from "viem/chains";
import {
  parseNetwork,
  parseTransactionHash,
  summarizeDeployment,
} from "./deployment.mjs";

const networks = {
  base: { chain: base, rpcUrl: "https://mainnet.base.org" },
  "base-sepolia": { chain: baseSepolia, rpcUrl: "https://sepolia.base.org" },
};

export async function inspectDeployment({ transactionHash, networkName = "base-sepolia", rpcUrl }) {
  const network = networks[parseNetwork(networkName)];
  const hash = parseTransactionHash(transactionHash);
  const endpoint = rpcUrl ?? network.rpcUrl;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
    throw new Error("BASE_RPC_URL must use HTTPS.");
  }

  const client = createPublicClient({
    chain: network.chain,
    transport: http(endpoint),
  });
  const chainId = await client.getChainId();
  if (chainId !== network.chain.id) {
    throw new Error(`Wrong network: expected chain ID ${network.chain.id}, received ${chainId}.`);
  }

  const [transaction, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash }),
  ]);
  if (transaction.to !== null) {
    throw new Error("The supplied transaction is not a contract-creation transaction.");
  }
  if (receipt.status !== "success" || !receipt.contractAddress) {
    throw new Error("Contract deployment transaction did not successfully create a contract.");
  }

  const runtimeBytecode = await client.getCode({ address: receipt.contractAddress });
  if (!runtimeBytecode || runtimeBytecode === "0x") {
    throw new Error("No runtime bytecode found at the created contract address.");
  }

  const summary = summarizeDeployment({ transaction, receipt, runtimeBytecode });
  return {
    ...summary,
    network: networkName,
    chainId,
    runtimeBytecodeHash: keccak256(runtimeBytecode),
    executionFeeETH: formatEther(BigInt(summary.executionFeeWei)),
    feeNote: "Execution fee only; this excludes Base L1 data fees.",
    readOnly: true,
  };
}

async function main() {
  const result = await inspectDeployment({
    transactionHash: process.env.TX_HASH,
    networkName: parseNetwork(process.env.BASE_NETWORK ?? "base-sepolia"),
    rpcUrl: process.env.BASE_RPC_URL,
  });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error("Base contract deployment inspection failed:", error.shortMessage ?? error.message);
  process.exitCode = 1;
});
