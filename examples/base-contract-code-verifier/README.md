# Base Contract Runtime Bytecode Verifier

A read-only CLI that checks whether a contract address on Base has deployed runtime bytecode and whether its Keccak-256 hash matches a hash you provide.

This is a useful integrity check when reviewing a known deployment. A matching hash is evidence that the returned runtime bytecode matches your expected bytes; it is not a full security audit and does not prove source-code correctness.

## Requirements

- Node.js 20 or newer
- A Base-compatible JSON-RPC endpoint
- The expected runtime bytecode hash from a trusted build or deployment record

## Setup (Windows CMD)

```cmd
cd examples\base-contract-code-verifier
npm install
```

## Verify on Base Mainnet

```cmd
set CONTRACT_ADDRESS=0xYourContractAddress
set EXPECTED_CODE_HASH=0xYour64CharacterRuntimeCodeHash
set BASE_NETWORK=mainnet
npm run verify
```

For Base Sepolia, set `BASE_NETWORK=sepolia`.

Optional environment variable:

- `BASE_RPC_URL`: custom RPC endpoint. Keep provider credentials out of source control.

## Tests

```cmd
npm test
```

## Safety and limitations

- Uses only public RPC reads (`eth_chainId` and `eth_getCode`).
- Does not request private keys, sign transactions, or broadcast transactions.
- Compare hashes generated from the exact runtime bytecode, accounting for compiler settings and immutable values.
- Proxy contracts may delegate to implementation contracts; verifying a proxy's own runtime code does not verify its implementation or current storage configuration.
- A matching bytecode hash is an integrity check, not a security audit.
