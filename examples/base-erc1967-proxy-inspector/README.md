# Base ERC-1967 Proxy Inspector

A read-only Node.js CLI that inspects the standard ERC-1967 implementation,
admin, and beacon storage slots of a contract on Base Mainnet or Base Sepolia.
It uses [viem](https://viem.sh/) and verifies the RPC chain ID before reading
storage.

This is useful when reviewing an upgradeable contract: it can reveal the
implementation or beacon address recorded in the standard proxy slots without
connecting a wallet or sending a transaction.

## Requirements

- Node.js 20 or newer
- npm
- A contract address on Base Mainnet or Base Sepolia

## Install and test

From this directory:

```bash
npm install
npm test
```

## Run

Base Sepolia (default):

```bash
BASE_NETWORK=base-sepolia CONTRACT_ADDRESS=0xYourProxyAddress npm run inspect
```

Base Mainnet:

```bash
BASE_NETWORK=base CONTRACT_ADDRESS=0xYourProxyAddress npm run inspect
```

Windows CMD:

```cmd
set BASE_NETWORK=base-sepolia
set CONTRACT_ADDRESS=0xYourProxyAddress
npm run inspect
```

PowerShell:

```powershell
$env:BASE_NETWORK = "base-sepolia"
$env:CONTRACT_ADDRESS = "0xYourProxyAddress"
npm run inspect
```

Set `BASE_RPC_URL` to override the default endpoint. The override must use
HTTPS, and the CLI checks that the RPC reports the selected Base chain ID
(8453 for Mainnet or 84532 for Sepolia) before querying storage.

## Output

The JSON result includes:

- `proxyKind`: `implementation`, `beacon`, `not-detected`, or `ambiguous`.
- `implementation`: decoded address from the ERC-1967 implementation slot, or null.
- `admin`: decoded address from the ERC-1967 admin slot, or null.
- `beacon`: decoded address from the ERC-1967 beacon slot, or null.
- `rawSlots`: original 32-byte storage values for independent inspection.
- `readOnly`: always true.

The slot identifiers are derived from the ERC-1967 labels using Ethereum
Keccak-256 and the standard `keccak256(label) - 1` formula.

## Safety and limitations

- Uses only read-only RPC calls. It never requests a wallet, private key, or
  seed phrase, and never signs or broadcasts a transaction.
- It checks only the standard ERC-1967 implementation, admin, and beacon slots.
  Minimal proxies (EIP-1167), diamond proxies, and custom proxy layouts may not
  be detected.
- A non-zero slot is an inspection signal, not proof that the address is a
  functioning or safe proxy. Verify the implementation code and upgrade
  controls independently before relying on a contract.
- A beacon slot reports the beacon contract address; this tool does not call
  the beacon to resolve its current implementation.
- An empty or zero implementation slot does not prove that a contract is not
  upgradeable; custom patterns may store implementation data elsewhere.
- RPC data comes from the selected provider and is not independently verified
  against another node. Public Base RPC endpoints may be rate-limited.

Never commit provider credentials or other secrets to source control.

## Network references

| Network | Chain ID | Default RPC | Explorer |
| --- | ---: | --- | --- |
| Base Mainnet | 8453 | `https://mainnet.base.org` | [BaseScan](https://basescan.org) |
| Base Sepolia | 84532 | `https://sepolia.base.org` | [BaseScan Sepolia](https://sepolia.basescan.org) |

See the [official Base network documentation](https://docs.base.org/base-chain/quickstart/connecting-to-base)
for current network configuration.
