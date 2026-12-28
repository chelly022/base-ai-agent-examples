import { readFile } from "node:fs/promises";
import { reviewBundle } from "./reviewer.mjs";

const [file, network = "mainnet"] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node index.mjs <bundle.json> <mainnet|sepolia>");
  process.exit(1);
}
const chainId = network === "mainnet" ? 8453 : network === "sepolia" ? 84532 : null;
if (!chainId) throw new Error("Network must be mainnet or sepolia");
const bundle = JSON.parse(await readFile(file, "utf8"));
console.log(JSON.stringify(reviewBundle(bundle, chainId), null, 2));
