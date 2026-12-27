# Base RPC Endpoint Comparator

A read-only Node.js CLI that checks several Base RPC endpoints side by side. It verifies each endpoint's chain ID, retrieves its latest block, records response latency, and reports whether healthy endpoints agree on the latest block hash and height.

## Requirements

- Node.js 22 or newer
- HTTPS JSON-RPC endpoints for Base Mainnet or Base Sepolia

## Setup and tests

```bash
npm test
```

No third-party packages are required.

## Run

```bash
node index.mjs mainnet https://your-rpc-one https://your-rpc-two
node index.mjs sepolia https://your-sepolia-rpc-one https://your-sepolia-rpc-two
```

Windows CMD:

```cmd
node index.mjs mainnet https://your-rpc-one https://your-rpc-two
node index.mjs sepolia https://your-sepolia-rpc-one https://your-sepolia-rpc-two
```

Replace the example URLs with RPC endpoints from providers you trust. The CLI accepts one or more endpoints and checks them concurrently.

## Output

JSON includes the network, expected chain ID, timestamp, healthy endpoint count, endpoint count, head agreement summary, and for each endpoint its health, chain ID, block height/hash, latency, and error if any.

## Security and limitations

- Uses only read-only `eth_chainId` and `eth_getBlockByNumber` requests; it does not connect a wallet, request keys, sign, approve, or broadcast transactions.
- Endpoint URLs must use HTTPS.
- A matching latest block is a useful consistency signal, not proof that an RPC provider is trustworthy or fully synced.
- Providers may rate-limit requests. A timeout or transient network failure can mark an otherwise valid endpoint unhealthy.
- This tool does not independently verify block data or guarantee endpoint availability after the check.
