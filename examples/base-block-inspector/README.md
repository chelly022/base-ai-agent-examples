# Base Block Inspector

A read-only Node.js CLI that inspects the latest Base block or a selected block
number using [viem](https://viem.sh/).

It reports the block number, hashes, timestamp, transaction count, gas usage,
gas limit, gas utilization, and base fee per gas. It supports Base Mainnet and
Base Sepolia and checks the RPC chain ID before reading block data.

## Requirements

- Node.js 22 or newer
- npm

## Setup and tests

```bash
npm install
npm test
```

## Run

Latest Base Mainnet block:

```bash
npm run inspect
```

A specific Base Mainnet block:

```bash
npm run inspect -- mainnet 12345678
```

Base Sepolia latest block:

```bash
npm run inspect -- sepolia latest
```

A block number may be decimal or 0x-prefixed hexadecimal.

Windows CMD:

```cmd
node index.mjs mainnet latest
node index.mjs mainnet 12345678
node index.mjs sepolia latest
```

PowerShell:

```powershell
node index.mjs mainnet latest
node index.mjs mainnet 12345678
node index.mjs sepolia latest
```

Set `BASE_RPC_URL` to override the default RPC endpoint. Overrides must use
HTTPS. The CLI verifies the connected chain ID before querying the block.

## Output

The JSON result includes the network, chain ID, block number, block hash,
parent hash, Unix timestamp, ISO timestamp, transaction count, gas used, gas
limit, gas utilization, base fee per gas (in wei), and a `readOnly` flag.
Integer quantities are returned as decimal strings to avoid precision loss.

## Security and limitations

- Uses read-only RPC block queries only; it does not connect a wallet, request
  keys, sign messages, approve tokens, or broadcast transactions.
- Block data is supplied by the configured RPC provider and is not independently
  verified against another node.
- The transaction count is the number of transaction hashes returned for the
  selected block; individual transactions are not fetched.
- Gas utilization is derived from the block's gas used divided by its gas limit.
- Base fee per gas is a block field and does not represent the complete cost of
  a transaction; Base L1 data fees and execution-specific details are separate.
- Public RPC endpoints may be rate-limited. Use a trusted provider for production.
