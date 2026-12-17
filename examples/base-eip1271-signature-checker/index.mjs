import { createPublicClient, http, encodeFunctionData, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { interpretEip1271Result, validateSignatureCheckInput } from "./check.mjs";

const ABI = [{
  type: "function",
  name: "isValidSignature",
  stateMutability: "view",
  inputs: [
    { name: "hash", type: "bytes32" },
    { name: "signature", type: "bytes" }
  ],
  outputs: [{ name: "magicValue", type: "bytes4" }]
}];

const network = process.argv[2];
const inputFile = process.argv[3];
const rpcUrl = process.env.BASE_RPC_URL;

if (!["base", "base-sepolia"].includes(network) || !inputFile) {
  console.error("Usage: npm run check -- <base|base-sepolia> <input.json>");
  process.exitCode = 1;
} else if (!rpcUrl) {
  console.error("Set BASE_RPC_URL to a trusted RPC endpoint for the selected Base network.");
  process.exitCode = 1;
} else {
  try {
    const { readFile } = await import("node:fs/promises");
    const raw = JSON.parse(await readFile(inputFile, "utf8"));
    const input = validateSignatureCheckInput(raw);
    const chain = network === "base" ? base : baseSepolia;
    const client = createPublicClient({ chain, transport: http(rpcUrl) });
    const chainId = await client.getChainId();
    if (chainId !== chain.id) {
      throw new Error(`RPC chain ID mismatch: expected ${chain.id}, received ${chainId}`);
    }
    if (!isAddress(input.wallet)) throw new Error("Invalid wallet address");
    const result = await client.call({
      to: input.wallet,
      data: encodeFunctionData({
        abi: ABI,
        functionName: "isValidSignature",
        args: [input.digest, input.signature]
      })
    });
    if (!result.data) throw new Error("Wallet returned empty data");
    const verdict = interpretEip1271Result(result.data.slice(0, 10));
    console.log(JSON.stringify({
      network: chain.name,
      chainId,
      wallet: input.wallet,
      digest: input.digest,
      ...verdict
    }, null, 2));
  } catch (error) {
    console.error(error.shortMessage ?? error.message);
    process.exitCode = 1;
  }
}
