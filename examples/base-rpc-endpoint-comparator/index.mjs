import { compareEndpoints } from "./comparator.mjs";

const network = process.argv[2] || "mainnet";
const urls = process.argv.slice(3);
if (urls.length === 0) {
  console.error("Usage: node index.mjs <mainnet|sepolia> <https-rpc-url> [<https-rpc-url> ...]");
  console.error("Example: node index.mjs mainnet https://rpc1.example https://rpc2.example");
  process.exit(1);
}
const result = await compareEndpoints(urls, network);
console.log(JSON.stringify(result, null, 2));
if (result.healthyCount === 0) process.exitCode = 2;
