# Base Transaction Receipt Inspector

A read-only Node.js CLI that inspects a transaction receipt on Base Mainnet or
Base Sepolia using [viem](https://viem.sh/).

It reports whether execution succeeded or reverted, the containing block,
confirmation count, sender and recipient, gas used, effective gas price, and
the execution fee calculated from the receipt.

## Requirements

- Node.js 22 or newer
- npm
- A transaction hash from Base Mainnet or Base Sepolia

## Setup

```bash
npm install
npm test
```

## Run

Base Sepolia (default):

```bash
BASE_NETWORK=base-sepolia TX_HASH=0xYourTransactionHash npm run inspect
```

Base Mainnet:

```bash
BASE_NETWORK=base TX_HASH=0xYourTransactionHash npm run inspect
```

Windows CMD:

```cmd
set BASE_NETWORK=base-sepolia
set TX_HASH=0xYourTransactionHash
npm run inspect
```

PowerShell:

```powershell
$env:BASE_NETWORK = "base-sepolia"
$env:TX_HASH = "0xYourTransactionHash"
npm run inspect
```

Set `BASE_RPC_URL` to use a custom RPC endpoint. The endpoint must use HTTPS,
and the tool verifies the RPC chain ID before requesting the receipt.

## Fee interpretation

`executionFeeETH` is calculated as `gasUsed × effectiveGasPrice`. It is the
execution component reported by the receipt and **does not include Base's L1
data fee**. Do not treat it as the complete transaction cost. The tool does not
estimate or infer the L1 fee.

The confirmation count is calculated from the latest block returned by the
selected RPC endpoint and is not a guarantee of finality.

## Security and limitations

- Uses read-only RPC methods; it never connects a wallet or requests a key.
- Does not sign, submit, or broadcast transactions.
- A transaction hash must be a 32-byte hexadecimal value.
- A missing transaction or RPC failure is reported as an error.
- Public RPC endpoints may be rate-limited; use a trusted provider for
  production workloads.
