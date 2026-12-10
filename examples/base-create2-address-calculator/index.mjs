#!/usr/bin/env node
import { keccak256 } from "viem";
import { calculateCreate2Address } from "./create2.mjs";

const [deployer, salt, initCode] = process.argv.slice(2);

if (!deployer || !salt || initCode === undefined) {
  console.error("Usage: npm run calculate -- <deployer-address> <salt-bytes32> <init-code-hex>");
  process.exitCode = 1;
} else {
  try {
    const address = calculateCreate2Address({ deployer, salt, initCode });
    console.log(JSON.stringify({
      method: "CREATE2",
      deployer,
      salt,
      initCodeHash: keccak256(initCode),
      predictedAddress: address,
      requiresRpc: false,
      readOnly: true
    }, null, 2));
  } catch (error) {
    console.error("CREATE2 calculation failed:", error.message);
    process.exitCode = 1;
  }
}
