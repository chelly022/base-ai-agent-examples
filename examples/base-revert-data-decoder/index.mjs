import { decodeRevertData } from "./decode.mjs";

const [data, abiPath] = process.argv.slice(2);
if (!data) {
  console.error("Usage: node index.mjs <revert-data-hex> [errors-abi.json]");
  process.exit(1);
}
let abi = [];
if (abiPath) {
  const { readFile } = await import("node:fs/promises");
  abi = JSON.parse(await readFile(abiPath, "utf8"));
}
try {
  console.log(JSON.stringify(decodeRevertData(data, abi), (_, value) => typeof value === "bigint" ? value.toString() : value, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
