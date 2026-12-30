import { readFile } from "node:fs/promises";
import { auditTokenMetadata, formatRawAmount } from "./audit.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node index.mjs token-metadata.json");
  process.exit(2);
}
try {
  const input = JSON.parse(await readFile(file, "utf8"));
  const result = auditTokenMetadata(input);
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 1;
  else if (input.sampleRawAmount !== undefined) {
    console.log("Formatted sample:", formatRawAmount(input.sampleRawAmount, input.decimals));
  }
} catch (e) {
  console.error("Input error:", e.message);
  process.exit(1);
}
