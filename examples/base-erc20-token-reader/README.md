# Base ERC-20 Token Balance Reader

A read-only Node.js CLI that queries an ERC-20 token balance on Base Mainnet or Base Sepolia. It reads `balanceOf`, `decimals`, and `symbol`, checks the RPC chain ID, and formats the raw integer balance without floating-point arithmetic.

## Requirements

- Node.js 20 or newer
- A Base-compatible JSON-RPC endpoint
- An ERC-20 contract that implements the standard `balanceOf(address)`, `decimals()`, and `symbol()` view methods

## Install (Windows CMD)

```cmd
cd examples\base-erc20-token-reader
npm install
```

## Read a balance

Set the token contract and wallet address. The default network is Base Mainnet.

```cmd
set TOKEN_ADDRESS=0xYourTokenContract
set HOLDER_ADDRESS=0xWalletToCheck
set BASE_NETWORK=mainnet
npm run read
```

For Base Sepolia:

```cmd
set BASE_NETWORK=sepolia
npm run read
```

Optional environment variable:

- `BASE_RPC_URL`: custom RPC endpoint. Keep provider credentials private and do not commit them.

## Tests

```cmd
npm test
```

## Safety and limitations

This example performs read-only RPC calls. It does not need a private key, connect a signing wallet, submit transactions, or move tokens. It expects the standard ERC-20 ABI where `symbol()` returns a string; non-standard tokens may require an ABI adjustment. A successful RPC response does not independently verify that a token is legitimate.
