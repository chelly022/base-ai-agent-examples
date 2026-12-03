# Base EIP-1559 Fee Inspector

A read-only CLI that queries the latest block and current EIP-1559 fee suggestions from Base Mainnet or Base Sepolia.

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
node index.mjs mainnet
node index.mjs sepolia
```

To use a custom RPC endpoint, set `BASE_RPC_URL` before running the command.

PowerShell:
```powershell
$env:BASE_RPC_URL="https://your-base-rpc.example"
node index.mjs mainnet
```

Windows CMD:
```cmd
set BASE_RPC_URL=https://your-base-rpc.example
node index.mjs mainnet
```

## Output

The tool reports the latest block number, base fee, suggested maximum fee, and suggested priority fee. All wei amounts are decimal strings to avoid JavaScript number precision loss.

## Safety and limitations

- Uses public read-only JSON-RPC calls only.
- Does not request wallet access, sign, approve, or broadcast transactions.
- Fee values are estimates at query time and may change before a transaction is submitted.
- It does not calculate a user's final transaction cost or include application-specific fee behavior.
- The RPC chain ID is checked before returning fee data.
