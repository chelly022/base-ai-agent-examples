import { readFile } from "node:fs/promises";
import { planBatch } from "./planner.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run plan -- <calls.json>");
  process.exitCode = 1;
} else {
  try {
    console.log(JSON.stringify(planBatch(JSON.parse(await readFile(file, "utf8"))), null, 2));
  } catch (error) {
    console.error("Batch plan error:", error.message);
    process.exitCode = 1;
  }
}
