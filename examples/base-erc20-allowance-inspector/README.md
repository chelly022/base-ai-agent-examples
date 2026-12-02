# Base ERC-20 Allowance Inspector

Read the current ERC-20 allowance that an owner has granted to a spender on Base Mainnet or Base Sepolia. This can help users review token approvals before interacting with a dapp or smart contract.

## Requirements

- Node.js 20 or newer
- A standard ERC-20 token contract that implements `allowance(address,address)`, `decimals()`, and string-returning `symbol()`
- Token, owner, and spender addresses

## Run on Windows CMD

From this directory:

```cmd
npm install
npm test
set BASE_NETWORK=base
set TOKEN_ADDRESS=0xYourTokenAddress
set OWNER_ADDRESS=0xYourWalletAddress
set SPENDER_ADDRESS=0xSpenderAddress
npm run inspect
```

For Base Sepolia, use `set BASE_NETWORK=base-sepolia`. You can optionally set `BASE_RPC_URL` to an HTTPS RPC endpoint for the selected network.

The output includes the raw allowance as an integer string and a human-readable amount using the token's on-chain decimals. Allowance is the amount the spender is currently permitted to transfer; it is not the owner's token balance.

## Safety and limitations

- This example only calls read-only contract methods. It does not approve, revoke, sign, or broadcast transactions.
- It checks the RPC chain ID before reading the token contract.
- It assumes the standard ERC-20 ABI and a string-returning `symbol()`; non-standard tokens may not work.
- A zero allowance means no amount is currently approved through this allowance entry. A non-zero allowance does not by itself prove that a spender is malicious.
- Verify the token and spender addresses independently. This tool does not assess contract trustworthiness or revoke approvals.
