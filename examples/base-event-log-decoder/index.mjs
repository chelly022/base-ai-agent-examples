import { readFile } from "node:fs/promises";
import { decodeLog, stringifyDecodedEvent } from "./decode.mjs";

async function readJson(path, label) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    throw new Error(`Could not read ${label} JSON at "${path}": ${error.message}`);
  }
}

async function main() {
  const [abiPath, logPath] = process.argv.slice(2);
  if (!abiPath || !logPath) {
    throw new Error("Usage: npm run decode -- <abi.json> <log.json>");
  }

  const abi = await readJson(abiPath, "ABI");
  const log = await readJson(logPath, "log");
  const decoded = decodeLog({ abi, log });
  process.stdout.write(`${stringifyDecodedEvent(decoded)}\n`);
}

main().catch((error) => {
  console.error(`Decode failed: ${error.message}`);
  process.exitCode = 1;
});
