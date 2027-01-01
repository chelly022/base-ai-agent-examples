import { readFile } from "node:fs/promises";
import { lintBaseConfig } from "./lint.mjs";
try {
  const path = process.argv[2];
  if (!path) throw new Error("Usage: node cli.mjs <config.json>");
  const config = JSON.parse(await readFile(path,"utf8"));
  const result = lintBaseConfig(config);
  console.log(JSON.stringify(result,null,2));
  if (!result.valid) process.exitCode = 1;
} catch (error) { console.error(error.message); process.exitCode = 1; }
