# Base Multicall Read Inspector

Run multiple read-only smart-contract calls in one Multicall3 request on Base Mainnet or Base Sepolia. This is useful for dashboards, agents, and scripts that need several contract values at a consistent block height without sending a transaction.

Each item in `CALLS_JSON` supplies a contract address, a human-readable ABI function signature, and optional arguments. Calls may target different contracts. Individual failures are returned alongside successful results rather than aborting the entire batch.

## Requirements

- Node.js 20 or later
- An HTTPS JSON-RPC endpoint for Base Mainnet or Base Sepolia
- Contracts exposing the requested read-only functions

## Windows CMD

From this directory:

```cmd
npm install
set BASE_NETWORK=base-sepolia
set CALLS_JSON=[{"address":"0xYourTokenAddress","function":"function name() view returns (string)"},{"address":"0xYourTokenAddress","function":"function totalSupply() view returns (uint256)"}]
npm test
npm run inspect
```

For Base Mainnet, set `BASE_NETWORK=base`. Set `BLOCK_NUMBER` to a decimal block number to read historical state; omit it to use the latest state.

## PowerShell

```powershell
npm install
$env:BASE_NETWORK = "base-sepolia"
$env:CALLS_JSON = '[{"address":"0xYourTokenAddress","function":"function name() view returns (string)"},{"address":"0xYourTokenAddress","function":"function totalSupply() view returns (uint256)"}]'
$env:BLOCK_NUMBER = "25000000"
npm test
npm run inspect
```

You may override the public RPC endpoint with `BASE_RPC_URL`; custom endpoints must use HTTPS.

## Input format

`CALLS_JSON` is a JSON array with 1–100 entries:

```json
[
  {
    "address": "0xYourTokenAddress",
    "function": "function balanceOf(address) view returns (uint256)",
    "args": ["0xYourWalletAddress"]
  }
]
```

Use a complete human-readable ABI function signature, including parameter and return types. Omit `args` for functions without inputs. Results retain request order. Big integer values are serialized as decimal strings.

## Safety and limitations

- Uses public read-only RPC calls; no wallet connection, private keys, signing, approvals, or transaction broadcasts.
- Verifies the RPC chain ID before executing the batch.
- Reports each failed call separately; successful calls remain available.
- Verify contract addresses, function signatures, and arguments independently.
- Historical block availability, batch-size, and rate limits depend on the RPC provider.
- Reading contract state does not prove that a contract is safe or audited.
