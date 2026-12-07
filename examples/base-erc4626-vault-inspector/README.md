# Base ERC-4626 Vault Inspector

Read ERC-4626 vault accounting data on Base Mainnet and Base Sepolia using a public RPC client.

## Features

- Verifies the RPC chain ID before making contract reads.
- Reads the underlying asset, vault share decimals, total assets, and total share supply.
- Reads the vault conversion rate in both directions using one whole share and one whole asset.
- Optionally calls `previewDeposit` for a supplied underlying-asset amount.
- Returns raw integer values alongside decimal-formatted values.
- Does not connect a wallet, sign messages, approve tokens, or broadcast transactions.

## Requirements

- Node.js 20+
- npm

## Install and test

```sh
npm install
npm test
```

## Usage

From this directory:

```sh
node index.mjs <vault-address> [mainnet|sepolia] [deposit-amount]
```

Examples:

```sh
node index.mjs 0x1111111111111111111111111111111111111111 mainnet
node index.mjs 0x1111111111111111111111111111111111111111 mainnet 25.5
node index.mjs 0x1111111111111111111111111111111111111111 sepolia 10
```

Set `BASE_MAINNET_RPC_URL` or `BASE_SEPOLIA_RPC_URL` to override the public RPC endpoint.

The example address above is a placeholder. Supply an ERC-4626 vault deployed on the selected network.

## Interpretation and limitations

- `totalAssets` is denominated in the underlying asset; `totalSupply` is denominated in vault shares.
- Conversion functions follow the vault's on-chain implementation and rounding rules.
- `previewDeposit` is a view estimate at query time. It is not a quote guarantee and does not submit a deposit.
- This inspector does not verify audits, strategy risks, liquidity, withdrawal limits, or whether a vault is trustworthy.
- Values may change between separate RPC calls.

Only standard ERC-4626 view methods are queried. Unsupported or non-compliant vaults may revert.
