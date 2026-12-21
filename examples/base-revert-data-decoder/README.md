# Base Revert Data Decoder

Decode EVM revert payloads encountered while debugging smart contracts on Base Mainnet or Base Sepolia. It recognizes standard `Error(string)` and `Panic(uint256)` payloads, and can decode custom Solidity errors when supplied the contract ABI.

## Setup

```cmd
cd examples\base-revert-data-decoder
npm install
npm test
```

## Usage

Pass the revert payload hex, optionally followed by a JSON ABI file containing error definitions:

```cmd
node index.mjs 0x08c379a0...
node index.mjs 0x<custom-error-data> errors-abi.json
```

The output includes the error name/signature, decoded arguments when available, and a classification. Unknown selectors retain the raw data for further investigation.

## Safety

This is an offline decoder: it does not connect to an RPC endpoint, request wallet access, sign messages, or send transactions. Custom errors can be ambiguous when selectors collide; verify results against the correct contract ABI.
