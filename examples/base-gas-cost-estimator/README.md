# Base Gas Cost Estimator

A small, read-only CLI that estimates the ETH transaction fee for a proposed call on Base Mainnet or Base Sepolia. It checks the RPC chain ID, asks the node for an `eth_estimateGas` result, reads the current gas price, and reports both the estimated fee and a 20% gas-limit buffer.

## Requirements

- Node.js 20 or newer
- Access to a Base-compatible JSON-RPC endpoint

## Setup (Windows CMD)

```cmd
cd examples\base-gas-cost-estimator
npm install
```

## Configure and run

Set the destination address and choose the network. The default is Base Mainnet.

```cmd
set TO_ADDRESS=0xYourDestinationAddress
set BASE_NETWORK=mainnet
set VALUE_ETH=0
npm run estimate
```

For Base Sepolia:

```cmd
set BASE_NETWORK=sepolia
npm run estimate
```

Optional environment variables:

- `FROM_ADDRESS`: sender address to include in the gas simulation
- `VALUE_ETH`: ETH value to simulate (defaults to `0`)
- `DATA`: calldata as even-length, 0x-prefixed hex (defaults to `0x`)
- `BASE_RPC_URL`: custom RPC URL; keep private provider credentials out of source control

## Tests

```cmd
npm test
```

## Safety

This tool only performs public RPC reads and simulation. It does not request a private key, sign a transaction, submit a transaction, or move funds. Estimates are indicative: actual fees can change with network conditions, transaction state, and the execution path.
