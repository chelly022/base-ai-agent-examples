# Base Transaction Bundle Reviewer

A dependency-free Node.js utility that reviews a JSON list of unsigned EVM transaction objects before wallet signing. It checks basic field formatting, hex quantities, destination addresses, conflicting calldata fields, EIP-1559 fee ordering, chain IDs, and total native value.

## Requirements

- Node.js 22 or newer
- JSON file containing an array of transaction request objects

## Tests

```cmd
npm test
```

## Usage

Create a JSON file containing a list of transaction objects using RPC-style hex quantities, then run:

```cmd
node index.mjs bundle.json mainnet
node index.mjs bundle.json sepolia
```

Example `bundle.json`:

```json
[
  {
    "to": "0x1111111111111111111111111111111111111111",
    "value": "0x0",
    "data": "0xa9059cbb",
    "chainId": "0x2105",
    "gas": "0x5208",
    "maxFeePerGas": "0x100",
    "maxPriorityFeePerGas": "0x2"
  },
  {
    "to": "0x2222222222222222222222222222222222222222",
    "value": "0x10",
    "data": "0x",
    "chainId": "0x2105"
  }
]
```

## What it checks

- Destination address formatting (or null for contract creation)
- Hex encoding for calldata and transaction quantities
- `data` and `input` consistency when both are present
- Priority fee not greater than max fee
- Chain ID presence/mismatch against Base Mainnet (8453) or Sepolia (84532)
- Aggregate native value in wei

## Safety and limitations

This tool only parses local JSON and performs structural checks. It does not simulate execution, resolve token approvals, inspect contract code, connect to a wallet, sign, or broadcast. A structurally valid transaction may still be malicious or revert; carefully review destinations, calldata, and contract behavior before signing. The report is not a security audit.
