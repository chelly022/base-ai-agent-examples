# Base ERC-1155 Balance Inspector

A read-only CLI that queries an ERC-1155 contract's `balanceOf(account, id)` and `uri(id)` functions on Base Mainnet or Base Sepolia.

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
node index.mjs mainnet <contract-address> <account-address> <token-id>
node index.mjs sepolia <contract-address> <account-address> <token-id>
```

Token IDs may be non-negative decimal integers or `0x`-prefixed hexadecimal integers. To use a custom RPC endpoint, set `BASE_RPC_URL`.

Windows CMD:

```cmd
set BASE_RPC_URL=https://your-base-rpc.example
node index.mjs mainnet 0x1111111111111111111111111111111111111111 0x2222222222222222222222222222222222222222 42
```

## Output

- Network and verified chain ID
- ERC-1155 contract and account addresses
- Token ID and exact balance as decimal strings
- Raw metadata URI returned by the contract

## Safety and limitations

- Uses read-only RPC calls only; it does not connect a wallet, sign, approve, or broadcast transactions.
- Does not assume ERC-20 decimals; ERC-1155 balances are reported as raw integer units.
- Returns the URI exactly as supplied by the contract and does not fetch off-chain metadata.
- The RPC chain ID is checked before reading the contract.
