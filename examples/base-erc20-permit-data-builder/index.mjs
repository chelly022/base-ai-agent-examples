import { readFile } from "node:fs/promises";
import { buildPermitTypedData } from "./permit.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run build -- <permit-input.json>");
  process.exitCode = 1;
} else {
  try {
    const input = JSON.parse(await readFile(file, "utf8"));
    console.log(JSON.stringify(buildPermitTypedData(input), (_, value) => typeof value === "bigint" ? value.toString() : value, 2));
  } catch (error) {
    console.error("Permit data error:", error.message);
    process.exitCode = 1;
  }
}
