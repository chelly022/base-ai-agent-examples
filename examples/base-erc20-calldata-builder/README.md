# Base ERC-20 Calldata Builder

Encode standard ERC-20 `transfer`, `approve`, and `transferFrom` calls into transaction calldata locally. Useful for inspecting or preparing ABI payloads for Base transaction tooling.

## Requirements

- Node.js 18+
- npm

## Windows CMD

```cmd
cd examples\base-erc20-calldata-builder
npm install
node index.mjs transfer 0x0000000000000000000000000000000000000001 1000000
node index.mjs approve 0x0000000000000000000000000000000000000002 0
node index.mjs transferFrom 0x0000000000000000000000000000000000000001 0x0000000000000000000000000000000000000002 100
npm test
```

Amounts are integer token base units, not human-readable token amounts. For example, a token with 6 decimals uses `1000000` for 1 token.

## Safety

This tool encodes calldata offline only. It does not connect to Base RPC, access a wallet, sign, or broadcast transactions. Encoding does not verify that the target contract is a genuine ERC-20, that the caller has sufficient balance/allowance, or that a transaction will succeed. Confirm the token contract and all arguments before signing or sending.
