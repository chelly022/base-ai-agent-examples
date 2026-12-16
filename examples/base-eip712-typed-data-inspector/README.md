# Base EIP-712 typed-data inspector

Validate chain-bound EIP-712 JSON and calculate its typed-data digest for Base Mainnet or Base Sepolia. This is useful when reviewing structured data before a wallet or smart account is asked to sign it.

## Requirements

- Node.js 20 or later
- npm

## Setup

```bash
npm install
npm test
```

## Inspect typed data

Save a standard EIP-712 object as `typed-data.json`, including `domain`, `types`, `primaryType`, and `message`. The domain must contain the Base chain ID.

```json
{
  "domain": {
    "name": "Base Demo",
    "version": "1",
    "chainId": 8453,
    "verifyingContract": "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC"
  },
  "types": {
    "TransferIntent": [
      { "name": "recipient", "type": "address" },
      { "name": "amount", "type": "uint256" }
    ]
  },
  "primaryType": "TransferIntent",
  "message": {
    "recipient": "0x0000000000000000000000000000000000000001",
    "amount": "1000"
  }
}
```

Run:

```bash
npm run inspect -- typed-data.json
```

The output reports the recognized Base network, chain ID, primary type, and EIP-712 digest.

## Supported networks

- Base Mainnet: `8453`
- Base Sepolia: `84532`

## Security notes

- The tool hashes the supplied data locally with viem; it does not connect to an RPC.
- It does not request a wallet connection, produce a signature, submit an approval, or broadcast a transaction.
- A matching digest does not establish that a message is safe, authorized, or accepted by a contract. Review the domain, verifying contract, field definitions, and message values independently.
- Use the exact typed-data object expected by the application or contract. Different domain fields or values produce a different digest.
