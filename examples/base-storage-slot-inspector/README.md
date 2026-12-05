# Base Storage Slot Inspector

A read-only CLI for querying one raw EVM storage slot from a contract on Base Mainnet or Base Sepolia.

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
node index.mjs mainnet 0x<contract-address> 0x<storage-slot>
node index.mjs sepolia 0x<contract-address> 0x<storage-slot>
```

A short slot index such as `0x1` is left-padded to 32 bytes. A custom RPC endpoint can be supplied with `BASE_RPC_URL`.

Windows CMD:

```cmd
set BASE_RPC_URL=https://your-base-rpc.example
node index.mjs mainnet 0x<contract-address> 0x1
```

## Output

The inspector returns the verified network and chain ID, contract address, normalized 32-byte slot, raw storage value, and queried block tag.

## Safety and limitations

- Uses the read-only `eth_getStorageAt` RPC method; it does not connect a wallet, sign, approve, or broadcast transactions.
- Returns raw storage bytes, not a decoded Solidity variable. Correct interpretation requires the contract's storage layout and may be complicated by packed variables or proxy storage.
- Reads the latest state at query time; the value can change as the chain advances.
- The RPC chain ID is checked before reading.
