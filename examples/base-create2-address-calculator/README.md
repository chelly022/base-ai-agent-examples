# Base CREATE2 address calculator

Predict a deterministic smart-contract address before deployment using the EVM CREATE2 formula. The calculation uses the deployer address, a 32-byte salt, and the contract's exact creation bytecode (init code).

## Requirements

- Node.js 20 or later
- npm

## Setup

```bash
npm install
npm test
```

## Calculate an address

```bash
npm run calculate -- <deployer-address> <salt-bytes32> <init-code-hex>
```

Example using the canonical EIP-1014 test vector:

```bash
npm run calculate -- 0x0000000000000000000000000000000000000000 0x0000000000000000000000000000000000000000000000000000000000000000 0x00
```

The predicted address is `0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38`.

## How it works

The calculator derives:

```text
last20bytes(keccak256(
  0xff ++ deployer ++ salt ++ keccak256(initCode)
))
```

The deployer is normalized as an EVM address, the salt must be exactly 32 bytes, and init code must be valid even-length hex. The output includes the init-code hash and checksummed predicted address.

## Important notes

- Use the exact creation bytecode passed to the CREATE2 deployment operation, not the deployed runtime bytecode.
- Constructor arguments are part of init code and therefore affect the predicted address.
- The same deployer, salt, and init code produce the same address on different EVM chains, provided the deployer address is the same.
- A predicted address does not prove that a contract has been deployed there or that deployment will succeed.
- This tool is an offline calculation. It does not connect to an RPC, request a wallet, sign, approve, or broadcast a transaction.
