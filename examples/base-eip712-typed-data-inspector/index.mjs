import { readFile } from "node:fs/promises";
import { inspectTypedData } from "./typed-data.mjs";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: npm run inspect -- <typed-data.json>");
  process.exitCode = 1;
} else {
  try {
    const source = await readFile(filePath, "utf8");
    const typedData = JSON.parse(source);
    console.log(JSON.stringify(inspectTypedData(typedData), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
