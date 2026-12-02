#!/usr/bin/env node
import { inspectTransaction } from "./inspect.mjs";

const [toArg, dataArg, valueArg = "0"] = process.argv.slice(2);
if (!dataArg) {
  console.error("Usage: node index.mjs <to-address|-> <calldata-hex> [value-wei]");
  process.exitCode = 1;
} else {
  try {
    const result = inspectTransaction({
      to: toArg === "-" ? null : toArg,
      data: dataArg,
      value: valueArg
    });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
