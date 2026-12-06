# Base Transaction Nonce Inspector

A read-only CLI that compares an account's latest confirmed nonce with its pending nonce on Base Mainnet or Base Sepolia.

## Requirements

- Node.js 20 or later
- npm
- A Base-compatible JSON-RPC endpoint (the public chain endpoint is used by default)

## Install and test

```bash
npm install
npm test
```

## Usage

```bash
node index.mjs mainnet 0x<account-address>
node index.mjs sepolia 0x<account-address>
```

Set `BASE_RPC_URL` to use a custom RPC endpoint.

Windows CMD:

```cmd
set BASE_RPC_URL=https://your-base-rpc.example
node index.mjs mainnet 0x1111111111111111111111111111111111111111
```

## Output

The inspector reports the verified network and chain ID, account address, latest nonce, pending nonce, and their difference (`pendingNonceDelta`).

A positive delta means the RPC provider reports a higher nonce for the pending state than for the latest confirmed block. This can indicate queued or pending nonce activity.

## Safety and limitations

- Uses read-only RPC methods only; it does not connect a wallet, sign, approve, or broadcast transactions.
- The pending nonce is provider-dependent. The delta is not a guaranteed count of individual mempool transactions because providers can differ in transaction-pool visibility and handling of nonce gaps.
- A zero delta does not prove that no transaction is pending at every provider.
- The RPC chain ID is checked before reading nonce values.
