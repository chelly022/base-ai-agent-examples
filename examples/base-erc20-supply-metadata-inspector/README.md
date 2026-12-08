# Base ERC-20 Supply and Metadata Inspector

A read-only Node.js CLI that reads an ERC-20 token's `name()`, `symbol()`,
`decimals()`, and `totalSupply()` on Base Mainnet or Base Sepolia using
[viem](https://viem.sh/).

The result includes both the raw integer supply and its human-readable value
formatted using the token's reported decimals. This is useful for dashboards,
token research, and agent context without requiring a wallet.

## Requirements

- Node.js 22 or newer
- npm
- An ERC-20 token contract address

## Setup and tests

```bash
npm install
npm test
```

## Run

Base Sepolia:

```bash
BASE_NETWORK=base-sepolia TOKEN_ADDRESS=0xYourToken npm run inspect
```

Base Mainnet:

```bash
BASE_NETWORK=base TOKEN_ADDRESS=0xYourToken npm run inspect
```

Windows CMD:

```cmd
set BASE_NETWORK=base-sepolia
set TOKEN_ADDRESS=0xYourToken
npm run inspect
```

PowerShell:

```powershell
$env:BASE_NETWORK = "base-sepolia"
$env:TOKEN_ADDRESS = "0xYourToken"
npm run inspect
```

Set `BASE_RPC_URL` to override the default public RPC endpoint. The CLI
requires HTTPS and verifies the connected RPC chain ID before making contract
reads.

## Output

The JSON output contains the network, chain ID, token address, name, symbol,
decimals, raw total supply, formatted total supply, and a `readOnly` flag.

## Security and limitations

- Calls only ERC-20 view functions; it does not connect a wallet, sign, approve,
  or broadcast transactions.
- The contract's reported metadata and decimals are untrusted input. A malicious
  or non-standard contract can return misleading values or revert.
- The tool does not verify token legitimacy, ownership, liquidity, or market value.
- Public RPC endpoints may be rate-limited; use a trusted provider for production.
