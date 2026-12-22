import { analyzeFeeHistory } from "./analyze.mjs";

const rpc = process.env.BASE_RPC_URL;
const count = Number(process.argv[2] ?? 20);
if (!rpc) {
  console.error("Set BASE_RPC_URL to a Base Mainnet or Base Sepolia RPC endpoint.");
  process.exit(1);
}
if (!Number.isInteger(count) || count < 1 || count > 1024) {
  console.error("Block count must be an integer from 1 to 1024.");
  process.exit(1);
}
const request = async (method, params) => {
  const response = await fetch(rpc, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
  });
  if (!response.ok) throw new Error(`RPC HTTP error: ${response.status}`);
  const payload = await response.json();
  if (payload.error) throw new Error(payload.error.message ?? "RPC error");
  return payload.result;
};
try {
  const chainId = await request("eth_chainId", []);
  if (!["0x2105", "0x14a34"].includes(chainId.toLowerCase())) {
    throw new Error(`Unsupported chain ID ${chainId}; expected Base Mainnet (8453) or Base Sepolia (84532)`);
  }
  const history = await request("eth_feeHistory", [`0x${count.toString(16)}`, "latest", [25, 50, 75]]);
  console.log(JSON.stringify({ network: chainId === "0x2105" ? "Base Mainnet" : "Base Sepolia", ...analyzeFeeHistory(history), rewardPercentiles: [25, 50, 75] }, null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
