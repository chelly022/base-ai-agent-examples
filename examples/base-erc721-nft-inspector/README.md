# Base ERC-721 NFT Inspector

A read-only Node.js CLI that looks up an ERC-721 token's current owner and
`tokenURI` on Base Mainnet or Base Sepolia using [viem](https://viem.sh/).

It is useful for checking NFT contract state before an application or agent
uses a token. It does not connect a wallet, sign messages, or send transactions.

## Requirements

- Node.js 22 or newer
- npm
- An ERC-721 contract address and token ID

## Setup

```bash
npm install
npm test
```

## Run

Base Sepolia (default):

```bash
BASE_NETWORK=base-sepolia CONTRACT_ADDRESS=0xYourContract TOKEN_ID=1 npm run inspect
```

Base Mainnet:

```bash
BASE_NETWORK=base CONTRACT_ADDRESS=0xYourContract TOKEN_ID=1 npm run inspect
```

Windows CMD:

```cmd
set BASE_NETWORK=base-sepolia
set CONTRACT_ADDRESS=0xYourContract
set TOKEN_ID=1
npm run inspect
```

PowerShell:

```powershell
$env:BASE_NETWORK = "base-sepolia"
$env:CONTRACT_ADDRESS = "0xYourContract"
$env:TOKEN_ID = "1"
npm run inspect
```

Set `BASE_RPC_URL` to override the default public RPC endpoint. The script
requires HTTPS and checks the RPC chain ID before reading the contract.

## Output

The JSON result includes the network, chain ID, contract address, token ID,
owner address, and token URI. The token URI is returned as supplied by the
contract; this tool does not fetch or render off-chain metadata or images.

## Security and limitations

- Uses only ERC-721 `ownerOf(uint256)` and `tokenURI(uint256)` view calls.
- Never requests or stores a private key, seed phrase, or wallet connection.
- Does not sign or broadcast transactions.
- A contract may not implement the ERC-721 interface correctly; calls can revert.
- The returned URI is untrusted contract data. Do not automatically fetch it or
  trust metadata content without applying your application's URL and content
  safety rules.
- Public Base RPC endpoints are rate-limited and intended for development and
  light usage. Use a trusted provider for production workloads.
