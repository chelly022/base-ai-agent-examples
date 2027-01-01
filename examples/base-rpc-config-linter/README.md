# Base RPC Configuration Linter

A dependency-free Node.js utility that checks a JSON network configuration for common Base Mainnet / Base Sepolia mistakes before deployment.

## Checks
- Matches the selected network to its expected chain ID (8453 or 84532).
- Requires HTTPS for RPC, submission, and explorer URLs.
- Detects the Base sequencer submission endpoint being misconfigured as the general read RPC.
- Checks BaseScan vs Sepolia BaseScan host selection.
- Warns when the official public RPC is configured with `debug`, `trace`, or `txpool` namespace requirements.
- Notes that official public RPC endpoints are rate-limited and best-effort.

## Usage
Requires Node.js 18+.

```sh
npm test
node cli.mjs config.json
```

Example `config.json`:
```json
{
  "network": "base-mainnet",
  "chainId": 8453,
  "rpcUrl": "https://mainnet.base.org",
  "transactionSubmissionUrl": "https://mainnet-sequencer.base.org",
  "explorerUrl": "https://basescan.org",
  "requiredRpcNamespaces": ["eth", "debug"]
}
```

Exit code is nonzero when errors are found. Warnings and informational findings do not fail validation.

## References
- [Base network connection details](https://docs.base.org/get-started/connect-to-base)

## Limitations
This is a static configuration linter. It does not make network requests, test endpoint availability, validate API keys, or guarantee provider capabilities. Custom providers may expose different endpoints and namespaces; confirm their current documentation. Never put private keys or seed phrases in the config file.
