import { readFile } from "node:fs/promises";
import { lintAbi } from "./linter.mjs";

const path = process.argv[2];
if (!path) {
  console.error("Usage: node index.mjs <abi.json>");
  process.exit(2);
}
try {
  const abi = JSON.parse(await readFile(path, "utf8"));
  const result = lintAbi(abi);
  console.log("Base/EVM JSON ABI lint");
  if (result.summary) console.log(JSON.stringify(result.summary, null, 2));
  for (const issue of result.issues) console.error("ERROR:", issue);
  for (const warning of result.warnings) console.warn("WARN:", warning);
  if (result.issues.length) process.exitCode = 1;
  else console.log("No structural issues detected.");
} catch (error) {
  console.error("Could not read or parse ABI:", error.message);
  process.exit(1);
}
