# Base EIP-1271 contract-wallet signature checker

Query a smart contract wallet's EIP-1271 `isValidSignature(bytes32,bytes)` view method on Base Mainnet or Base Sepolia. The tool checks the RPC's chain ID and reports whether the wallet returns the standard EIP-1271 magic value.

## Requirements

- Node.js 20 or later
- npm
- A trusted read-only RPC endpoint for Base Mainnet or Base Sepolia

## Setup

```bash
npm install
npm test
```

## Input file

Create `signature-check.json` with a wallet contract address, a 32-byte digest, and signature bytes:

```json
{
  "wallet": "0x0000000000000000000000000000000000000001",
  "digest": "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "signature": "0x123456"
}
```

Use the actual contract wallet, digest, and signature for your test. The example values are placeholders and are not expected to validate.

## Run

Set the RPC URL in your environment and execute the checker.

Windows CMD:

```bat
set BASE_RPC_URL=https://your-base-rpc.example
npm run check -- base signature-check.json
```

PowerShell:

```powershell
$env:BASE_RPC_URL="https://your-base-rpc.example"
npm run check -- base signature-check.json
```

For Base Sepolia, use `base-sepolia` and a Sepolia RPC endpoint. The program verifies that the endpoint reports chain ID 8453 or 84532 as expected.

## Result interpretation

- `valid`: the contract returned `0x1626ba7e`, the EIP-1271 magic value.
- `invalid`: the contract returned `0xffffffff`.
- `unexpected-magic-value` or `malformed-response`: the response did not match the standard valid or invalid values.

## Security notes

- This is a read-only RPC call. It does not connect a wallet, sign, approve, or broadcast a transaction.
- A positive result only means the contract accepted the supplied digest and signature under its current on-chain validation logic. It is not a guarantee that the signature is safe for another app, domain, chain, or purpose.
- Review the digest, wallet contract, RPC provider, and intended signature context before relying on the result.
- Contract wallet validation can depend on current contract state, owners, modules, or policy; results may change as the wallet changes.
