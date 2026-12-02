# Base Transaction Calldata Inspector

A small, read-only CLI for inspecting common transaction calldata before interacting with a Base application.

It recognizes the standard ERC-20 `transfer`, `approve`, and `transferFrom` function signatures. It also reports empty calldata and unknown selectors conservatively.

## Requirements

- Node.js 20 or later
- npm

## Install and test

```bash
npm install
npm test
```

## Usage

From this directory:

```bash
node index.mjs 0xTokenContractAddress 0xa9059cbb... 0
```

Arguments are the destination address (use `-` when absent), calldata as a complete 0x-prefixed hex string, and optional native value in wei.

Example using a locally generated ERC-20 transfer payload:

```js
import { encodeFunctionData } from "viem";

const abi = [{
  type: "function",
  name: "transfer",
  stateMutability: "nonpayable",
  inputs: [{ name: "to", type: "address" }, { name: "amount", type: "uint256" }],
  outputs: [{ type: "bool" }]
}];

console.log(encodeFunctionData({
  abi,
  functionName: "transfer",
  args: ["0x0000000000000000000000000000000000000001", 1000000n]
}));
```

## Safety and limitations

- Runs locally; it does not connect to Base RPC endpoints.
- Does not request wallet access, sign, approve, or broadcast transactions.
- Recognizing a function selector does not prove the destination is a verified ERC-20 contract.
- Amounts are returned as raw integer strings. Token decimals and symbols are not inferred.
- Unknown calldata is reported without guessing its behavior.
- Empty calldata is not proof of a native transfer; inspect the destination and receipt separately.
