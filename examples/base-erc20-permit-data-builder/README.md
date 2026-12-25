# Base ERC-20 Permit Typed-Data Builder

Build and hash EIP-2612 `Permit` typed data for Base Mainnet (chain ID `8453`) or Base Sepolia (`84532`) locally. This helps inspect the exact domain and message before a wallet is asked to sign.

## Requirements

- Node.js 20+
- A token contract that actually implements EIP-2612
- The token's exact EIP-712 domain name and permit nonce for the owner

## Windows CMD

```cmd
cd examples\base-erc20-permit-data-builder
npm install
```

Create `permit-input.json`:

```json
{
  "tokenName": "Example Token",
  "tokenAddress": "0x1111111111111111111111111111111111111111",
  "owner": "0x2222222222222222222222222222222222222222",
  "spender": "0x3333333333333333333333333333333333333333",
  "value": "1000000000000000000",
  "nonce": "0",
  "deadline": "2000000000",
  "chainId": 8453
}
```

Run:

```cmd
npm run build -- permit-input.json
npm test
```

The output includes the EIP-712 domain, typed message, and 32-byte digest. Integer amounts are in the token's smallest units; use strings for large values. The token's EIP-712 domain may differ from the standard name/version assumptions, so verify its implementation and nonce before signing.

## Safety

This tool is offline. It does not access a wallet, create a signature, submit an approval, or broadcast a transaction. A valid digest does not prove the token is legitimate or that the permit will be accepted. Never sign permit data you have not independently verified.
