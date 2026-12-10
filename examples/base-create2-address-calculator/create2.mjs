import { concatHex, getAddress, isAddress, keccak256 } from "viem";

const SALT_PATTERN = /^0x[0-9a-fA-F]{64}$/;
const BYTECODE_PATTERN = /^0x(?:[0-9a-fA-F]{2})*$/;

/**
 * Predict a contract address using the EVM CREATE2 formula:
 * keccak256(0xff ++ deployer ++ salt ++ keccak256(initCode))[12:]
 *
 * This calculation is deterministic and does not require an RPC connection.
 */
export function calculateCreate2Address({ deployer, salt, initCode }) {
  if (typeof deployer !== "string" || !isAddress(deployer, { strict: false })) {
    throw new Error("deployer must be a valid 20-byte EVM address");
  }
  if (typeof salt !== "string" || !SALT_PATTERN.test(salt)) {
    throw new Error("salt must be exactly 32 bytes (0x followed by 64 hex characters)");
  }
  if (typeof initCode !== "string" || !BYTECODE_PATTERN.test(initCode)) {
    throw new Error("initCode must be 0x-prefixed hex containing complete bytes");
  }

  const normalizedDeployer = getAddress(deployer.toLowerCase());
  const normalizedSalt = salt.toLowerCase();
  const normalizedInitCode = initCode.toLowerCase();
  const digest = keccak256(
    concatHex([
      "0xff",
      normalizedDeployer,
      normalizedSalt,
      keccak256(normalizedInitCode)
    ])
  );

  return getAddress(`0x${digest.slice(-40)}`);
}
