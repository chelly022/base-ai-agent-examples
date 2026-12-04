# Base L1 Data Fee Inspector

A read-only CLI that asks the OP Stack Gas Price Oracle on Base for the L1 data fee associated with serialized transaction bytes.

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

Run with serialized transaction bytes:

```bash
node index.mjs mainnet 0x<serialized-transaction-bytes>
node index.mjs sepolia 0x<serialized-transaction-bytes>
```

To use a custom RPC endpoint, set `BASE_RPC_URL`.

Windows CMD:

```cmd
set BASE_RPC_URL=https://your-base-rpc.example
node index.mjs mainnet 0x<serialized-transaction-bytes>
```

## What it reports

- Network and verified chain ID
- OP Stack Gas Price Oracle address
- Number of serialized bytes supplied
- L1 data fee in wei as an exact decimal string

## Safety and limitations

- Uses read-only RPC calls and the oracle's `getL1Fee(bytes)` view function.
- Does not connect a wallet, sign, approve, or broadcast transactions.
- The result is an estimate for the supplied bytes at query time; it is not the full transaction fee. Execution gas is separate.
- Do not paste a signed raw transaction into a shell command: signed transaction bytes can be broadcast by anyone who obtains them. Use unsigned/sample bytes for testing and protect any transaction data.
- The RPC chain ID is checked before querying the oracle.
