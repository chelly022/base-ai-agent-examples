# Base ERC-20 Transfer Activity Inspector

Inspect the historical ERC-20 `Transfer` events involving one wallet for a selected token and block range on Base Mainnet or Base Sepolia.

The CLI reports incoming, outgoing, and net token amounts, plus each matching transfer's block, transaction hash, sender, recipient, raw integer value, formatted amount, and direction. Amount calculations use `bigint` and the token's on-chain `decimals()` value.

## Requirements

- Node.js 20 or later
- An HTTPS JSON-RPC endpoint for Base Mainnet or Base Sepolia
- A standard ERC-20 token exposing `decimals()` and `symbol()`

## Windows CMD

From this directory:

```cmd
npm install
set BASE_NETWORK=mainnet
set TOKEN_ADDRESS=0xYourTokenContract
set ACCOUNT_ADDRESS=0xYourWalletAddress
set FROM_BLOCK=25000000
set TO_BLOCK=25001000
npm test
npm run inspect
```

For Base Sepolia, set `BASE_NETWORK=sepolia`. You can override the public endpoint with `BASE_RPC_URL`.

## PowerShell

```powershell
npm install
$env:BASE_NETWORK = "mainnet"
$env:TOKEN_ADDRESS = "0xYourTokenContract"
$env:ACCOUNT_ADDRESS = "0xYourWalletAddress"
$env:FROM_BLOCK = "25000000"
$env:TO_BLOCK = "25001000"
npm test
npm run inspect
```

## Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `BASE_NETWORK` | No | `mainnet` (default) or `sepolia` |
| `BASE_RPC_URL` | No | Custom HTTPS JSON-RPC endpoint |
| `TOKEN_ADDRESS` | Yes | ERC-20 contract to inspect |
| `ACCOUNT_ADDRESS` | Yes | Wallet whose transfers are summarized |
| `FROM_BLOCK` | Yes | First block in the inclusive range |
| `TO_BLOCK` | Yes | Last block in the inclusive range |

The requested block range is limited to 50,000 blocks to reduce accidental oversized RPC queries. Providers may impose stricter limits. The example queries standard ERC-20 `Transfer(address,address,uint256)` events; tokens with non-standard transfer behavior may not be represented completely. It does not discover transactions outside the selected range.

## Safety and limitations

- Uses public, read-only RPC calls; it does not connect a wallet, request private keys, sign, approve, or broadcast transactions.
- Verify the token and wallet addresses independently before interpreting results.
- The reported net amount is the difference between matching incoming and outgoing transfer events, not a complete portfolio valuation.
- Rebasing, fee-on-transfer, bridge, or non-standard tokens may require additional interpretation.
