# Base Contract Deployment Inspector

A read-only Node.js CLI that inspects a contract-creation transaction on Base
Mainnet or Base Sepolia. It verifies the RPC chain ID, checks that the
transaction is a successful contract deployment, retrieves the created
contract's runtime bytecode, and reports its Keccak-256 hash and byte length.

## Requirements

- Node.js 20 or newer
- npm
- A contract deployment transaction hash on Base Mainnet or Base Sepolia

## Install and test

From this directory:

```bash
npm install
npm test
```

## Run

Base Sepolia is the default:

```bash
BASE_NETWORK=base-sepolia TX_HASH=0xYourDeploymentTransactionHash npm run inspect
```

Base Mainnet:

```bash
BASE_NETWORK=base TX_HASH=0xYourDeploymentTransactionHash npm run inspect
```

Windows CMD:

```cmd
set BASE_NETWORK=base-sepolia
set TX_HASH=0xYourDeploymentTransactionHash
npm run inspect
```

PowerShell:

```powershell
$env:BASE_NETWORK = "base-sepolia"
$env:TX_HASH = "0xYourDeploymentTransactionHash"
npm run inspect
```

Set `BASE_RPC_URL` to override the default HTTPS RPC endpoint. The tool
checks that the endpoint reports the selected chain ID before reading
transaction, receipt, and bytecode data.

## Output

The JSON summary includes the transaction hash, deployment block, creator,
created contract address, gas used, effective gas price, execution fee in wei
and ETH, runtime bytecode length, and runtime bytecode Keccak-256 hash.

The execution fee is gas used multiplied by effective gas price. It does not
include Base L1 data fees.

## Safety and limitations

- Uses read-only RPC methods only. It does not connect a wallet, request a
  private key, sign messages, or broadcast transactions.
- Only contract-creation transactions (transactions whose `to` field is null)
  are accepted.
- The runtime bytecode hash is a fingerprint of the code returned by the
  selected RPC provider. It is not a source-code verification or an audit.
- Libraries, immutables, compiler settings, and deployment patterns can affect
  bytecode comparisons. Compare hashes only against bytecode built with
  matching settings and linked libraries.
- RPC responses are trusted as supplied by the endpoint; use an independent
  provider for critical verification.
- Public Base RPC endpoints may be rate-limited.

Never commit provider credentials or other secrets to source control.

## Networks

| Network | Chain ID | Default RPC | Explorer |
| --- | ---: | --- | --- |
| Base Mainnet | 8453 | `https://mainnet.base.org` | [BaseScan](https://basescan.org) |
| Base Sepolia | 84532 | `https://sepolia.base.org` | [BaseScan Sepolia](https://sepolia.basescan.org) |

See the [Base network documentation](https://docs.base.org/base-chain/quickstart/connecting-to-base).
