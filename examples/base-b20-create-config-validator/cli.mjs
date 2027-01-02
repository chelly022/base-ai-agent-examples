#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { validateB20Config } from "./validate.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node cli.mjs <b20-config.json>");
  process.exit(2);
}

try {
  const config = JSON.parse(await readFile(file, "utf8"));
  const report = validateB20Config(config);
  console.log(JSON.stringify(report, null, 2));
  if (!report.valid) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof SyntaxError ? "Invalid JSON: " + error.message : "Unable to read config: " + error.message);
  process.exitCode = 2;
}
