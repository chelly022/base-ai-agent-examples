import { checksumAddress, isChecksummedAddress } from "./checksum.mjs";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node index.mjs <0x-address>");
  process.exitCode = 1;
} else {
  try {
    const checksummed = checksumAddress(input);
    console.log(`Address: ${input}`);
    console.log(`EIP-55:  ${checksummed}`);
    console.log(`Input checksum: ${isChecksummedAddress(input) ? "valid / canonical" : "not canonical (normalized)"}`);
  } catch (error) {
    console.error(`Invalid address: ${error.message}`);
    process.exitCode = 1;
  }
}
